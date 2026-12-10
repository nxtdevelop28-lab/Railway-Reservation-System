import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Booking, Passenger, SeatInventory, Train, TrainSchedule
from ..schemas import BookingCreate
import random


router = APIRouter(
    prefix="/api/bookings",
    tags=["Bookings"]
)


# -----------------------------------------
# GET USER BOOKING HISTORY
# GET /api/bookings/user/{user_id}
# -----------------------------------------

@router.get("/user/{user_id}")
def get_user_bookings(
    user_id: int,
    db: Session = Depends(get_db)
    ):

    bookings = (
        db.query(Booking, TrainSchedule, Train)
        .join(
            TrainSchedule,
            TrainSchedule.schedule_id == Booking.schedule_id
        )
        .join(
            Train,
            Train.train_id == TrainSchedule.train_id
        )
        .filter(Booking.user_id == user_id)
        .order_by(Booking.booking_id.desc())
        .all()
    )

    response = []

    for booking, schedule, train in bookings:

        passengers = (
            db.query(Passenger)
            .filter(
                Passenger.booking_id == booking.booking_id
            )
            .all()
        )

        response.append({

            "booking_id": booking.booking_id,
            "pnr": booking.pnr,
            "booking_status": booking.booking_status,

            "train_id": train.train_id,
            "train_number": train.train_number,
            "train_name": train.train_name,

            "schedule_id": schedule.schedule_id,
            "journey_date": str(schedule.journey_date),

            "travel_class": booking.travel_class,
            "total_fare": float(booking.total_fare),

            "passengers": [
                {
                    "name": p.passenger_name,
                    "age": p.age,
                    "gender": p.gender,
                    "seat_number": p.seat_number
                }
                for p in passengers
            ]

        })

    return response

@router.post("/create")
def create_booking(
    request: BookingCreate,
    db: Session = Depends(get_db)
):
    try:
        inventory = db.query(SeatInventory).filter(
            SeatInventory.schedule_id == request.schedule_id,
            SeatInventory.travel_class == request.travel_class
        ).first()

        if not inventory:
            raise HTTPException(
                status_code=404,
                detail="Seat inventory not found"
            )

        passenger_count = len(request.passengers)

        if passenger_count < 1 or passenger_count > 6:
            raise HTTPException(
                status_code=400,
                detail="Passenger count must be between 1 and 6"
    )
        # Atomically reserve seats.
        result = db.execute(
            update(SeatInventory)
            .where(
                SeatInventory.inventory_id == inventory.inventory_id,
                SeatInventory.available_seats >= passenger_count
            )
            .values(
                available_seats=
                    SeatInventory.available_seats - passenger_count
            )
        )

        if result.rowcount != 1:
            raise HTTPException(
                status_code=409,
                detail="Not enough seats available"
            )

        total_fare = inventory.fare * passenger_count

        pnr = secrets.token_hex(6).upper()

        booking = Booking(
            pnr=pnr,
            user_id=request.user_id,
            schedule_id=request.schedule_id,
            travel_class=request.travel_class,
            total_fare=total_fare,
            booking_status="CONFIRMED"
        )

        db.add(booking)
        db.flush()


            # Get already booked seat numbers
        existing_seats = db.query(Passenger.seat_number).join(
            Booking,
            Passenger.booking_id == Booking.booking_id
        ).filter(
            Booking.schedule_id == request.schedule_id,
            Booking.travel_class == request.travel_class,
            Booking.booking_status == "CONFIRMED",
            Passenger.seat_number.isnot(None)
        ).all()

        # Store existing seats in a set
        booked_seats = {seat[0] for seat in existing_seats}

        # Generate available seat numbers
        available_seats = [
            f"S{i:02d}"
            for i in range(1, inventory.total_seats + 1)
            if f"S{i:02d}" not in booked_seats
        ]

        # Check available seats
        if len(available_seats) < passenger_count:
            raise HTTPException(
                status_code=409,
                detail="Not enough seats available"
            )

        # Randomly select seats
        selected_seats = random.sample(
            available_seats,
            passenger_count
        )

        # Save passengers with seat numbers
        for passenger, seat_number in zip(
            request.passengers,
            selected_seats
        ):
            db.add(
                Passenger(
                    booking_id=booking.booking_id,
                    passenger_name=passenger.passenger_name,
                    age=passenger.age,
                    gender=passenger.gender,
                    seat_number=seat_number
                )
            )

        db.commit()


        return {
            "message": "Booking successful",
            "pnr": pnr,
            "booking_id": booking.booking_id,
            "total_fare": float(total_fare),
            "status": "CONFIRMED"
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Booking failed"
        )


@router.get("/pnr/{pnr}")
def get_pnr(
    pnr: str,
    db: Session = Depends(get_db)
):
    # Get booking and train details using JOIN
    result = db.query(
        Booking,
        Train
    ).join(
        TrainSchedule,
        Booking.schedule_id == TrainSchedule.schedule_id
    ).join(
        Train,
        TrainSchedule.train_id == Train.train_id
    ).filter(
        Booking.pnr == pnr.upper()
    ).first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="PNR not found"
        )

    booking, train = result

    # Get passenger details
    passengers = db.query(Passenger).filter(
        Passenger.booking_id == booking.booking_id
    ).all()

    return {
        "pnr": booking.pnr,
        "booking_status": booking.booking_status,
        "travel_class": booking.travel_class,

        # Newly added train name
        "train_name": train.train_name,

        "total_fare": float(booking.total_fare),

        "passengers": [
            {
                "name": p.passenger_name,
                "age": p.age,
                "gender": p.gender,
                "seat_number": p.seat_number
            }
            for p in passengers
        ]
    }
