
from datetime import timedelta  # noqa: I001

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import (
    Train,
    TrainRoute,
    TrainRunningDay,
    TrainSchedule,
    SeatInventory
)


ALLOWED_CLASSES = {"SL", "3A", "2A", "1A"}


def generate_schedules(
    db: Session,
    train_id: int,
    start_date,
    end_date,
    classes,
    capacities
):

    if end_date < start_date:
        raise HTTPException(
            400,
            "End date cannot be before start date"
        )

    if (end_date - start_date).days > 89:
        raise HTTPException(
            400,
            "Maximum schedule generation period is 90 days"
        )

    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train or not train.is_active:
        raise HTTPException(
            404,
            "Active train not found"
        )

    route_count = db.query(TrainRoute).filter(
        TrainRoute.train_id == train_id
    ).count()

    if route_count < 2:
        raise HTTPException(
            400,
            "Train must have at least two route stops"
        )

    running_days = {
        row.day_of_week
        for row in db.query(TrainRunningDay).filter(
            TrainRunningDay.train_id == train_id
        ).all()
    }

    if not running_days:
        raise HTTPException(
            400,
            "Configure train running days first"
        )

    if not classes:
        raise HTTPException(
            400,
            "At least one travel class is required"
        )

    if set(classes.keys()) != set(capacities.keys()):
        raise HTTPException(
            400,
            "Classes and capacities must have identical keys"
        )

    if not set(classes.keys()).issubset(ALLOWED_CLASSES):
        raise HTTPException(
            400,
            "Invalid travel class"
        )

    for travel_class, fare in classes.items():
        if fare <= 0:
            raise HTTPException(
                400,
                f"Fare for {travel_class} must be positive"
            )

        capacity = capacities[travel_class]

        if capacity <= 0 or capacity > 1000:
            raise HTTPException(
                400,
                f"Invalid capacity for {travel_class}"
            )

    existing_dates = {
        row.journey_date
        for row in db.query(TrainSchedule).filter(
            TrainSchedule.train_id == train_id,
            TrainSchedule.journey_date >= start_date,
            TrainSchedule.journey_date <= end_date
        ).all()
    }

    created = []

    current_date = start_date

    while current_date <= end_date:

        if (
            current_date.weekday() in running_days
            and current_date not in existing_dates
        ):

            schedule = TrainSchedule(
                train_id=train_id,
                journey_date=current_date
            )

            db.add(schedule)
            db.flush()

            for travel_class, fare in classes.items():

                inventory = SeatInventory(
                    schedule_id=schedule.schedule_id,
                    travel_class=travel_class,
                    total_seats=capacities[travel_class],
                    available_seats=capacities[travel_class],
                    fare=fare
                )

                db.add(inventory)

            created.append(current_date.isoformat())

        current_date += timedelta(days=1)

    db.commit()

    return {
        "message": "Schedule generation completed",
        "train_id": train_id,
        "created_count": len(created),
        "created_dates": created
    }
