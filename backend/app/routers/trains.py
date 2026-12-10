
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, aliased

from ..database import get_db
from ..models import (
    Train,
    Station,
    TrainRoute,
    TrainSchedule,
    SeatInventory
)

router = APIRouter(
    prefix="/api/trains",
    tags=["Trains"]
)


# --------------------------------
# GET ALL ACTIVE TRAINS
# GET /api/trains
# --------------------------------

@router.get("/")
def get_all_trains(
    db: Session = Depends(get_db)
):

    trains = (
        db.query(Train)
        .filter(Train.is_active == True)
        .all()
    )

    return [
        {
            "train_id": train.train_id,
            "train_number": train.train_number,
            "train_name": train.train_name,
            "is_active": train.is_active
        }
        for train in trains
    ]


# --------------------------------
# SEARCH TRAINS
# GET /api/trains/search
# --------------------------------

@router.get("/search")
def search_trains(
    source_station_code: Optional[str] = Query(None),
    destination_station_code: Optional[str] = Query(None),
    journey_date: Optional[date] = Query(None),
    db: Session = Depends(get_db)
):

    # Normalize station codes
    source_code = (
        source_station_code.strip().upper()
        if source_station_code else None
    )

    destination_code = (
        destination_station_code.strip().upper()
        if destination_station_code else None
    )

    # Validate source and destination
    if (
        source_code and destination_code
        and source_code == destination_code
    ):
        raise HTTPException(
            status_code=400,
            detail="Source and destination stations must be different"
        )

    # ------------------------------------------------
    # 1. Base query: Active trains and their schedules
    # ------------------------------------------------

    query = (
        db.query(Train, TrainSchedule)
        .join(
            TrainSchedule,
            TrainSchedule.train_id == Train.train_id
        )
        .filter(Train.is_active == True)
    )

    # ------------------------------------------------
    # 2. Apply optional source filter
    # ------------------------------------------------

    if source_code:

        source_exists = (
            db.query(TrainRoute.train_id)
            .join(
                Station,
                Station.station_id == TrainRoute.station_id
            )
            .filter(
                TrainRoute.train_id == Train.train_id,
                Station.station_code == source_code
            )
            .exists()
        )

        query = query.filter(source_exists)

    # ------------------------------------------------
    # 3. Apply optional destination filter
    # ------------------------------------------------

    if destination_code:

        destination_exists = (
            db.query(TrainRoute.train_id)
            .join(
                Station,
                Station.station_id == TrainRoute.station_id
            )
            .filter(
                TrainRoute.train_id == Train.train_id,
                Station.station_code == destination_code
            )
            .exists()
        )

        query = query.filter(destination_exists)

    # ------------------------------------------------
    # 4. Apply optional journey date
    # ------------------------------------------------

    if journey_date:

        query = query.filter(
            TrainSchedule.journey_date == journey_date
        )

    # Get matching train schedules
    results = (
        query
        .order_by(
            Train.train_id,
            TrainSchedule.journey_date
        )
        .all()
    )

    if not results:
        return []

    # ------------------------------------------------
    # 5. Fetch all route stops in one query
    # ------------------------------------------------

    train_ids = list({
        train.train_id
        for train, schedule in results
    })

    route_rows = (
        db.query(TrainRoute, Station)
        .join(
            Station,
            Station.station_id == TrainRoute.station_id
        )
        .filter(
            TrainRoute.train_id.in_(train_ids)
        )
        .order_by(
            TrainRoute.train_id,
            TrainRoute.day_number,
            TrainRoute.stop_number
        )
        .all()
    )

    # Group route stops by train
    routes_by_train = {}

    for route, station in route_rows:

        routes_by_train.setdefault(
            route.train_id, []
        ).append((route, station))

    # ------------------------------------------------
    # 6. Fetch all seat inventories in one query
    # ------------------------------------------------

    schedule_ids = [
        schedule.schedule_id
        for train, schedule in results
    ]

    inventory_rows = (
        db.query(SeatInventory)
        .filter(
            SeatInventory.schedule_id.in_(schedule_ids)
        )
        .all()
    )

    # Group inventory by schedule
    inventory_by_schedule = {}

    for item in inventory_rows:

        inventory_by_schedule.setdefault(
            item.schedule_id, []
        ).append(item)

    # ------------------------------------------------
    # 7. Build final response - ONE TRAIN PER SCHEDULE
    # ------------------------------------------------
    
    response = []
    
    # Remove duplicate schedule records
    unique_results = {}
    for train, schedule in results:
        unique_results[schedule.schedule_id] = (train, schedule)
    
    for train, schedule in unique_results.values():
    
        stops = routes_by_train.get(train.train_id, [])
    
        if len(stops) < 2:
            continue
        
        # Find source and destination indexes
        source_indexes = [
            i for i, (route, station) in enumerate(stops)
            if source_code is None
            or station.station_code == source_code
        ]
    
        destination_indexes = [
            i for i, (route, station) in enumerate(stops)
            if destination_code is None
            or station.station_code == destination_code
        ]
    
        selected_pair = next(
            (
                (i, j)
                for i in source_indexes
                for j in destination_indexes
                if i < j
            ),
            None
        )
    
        if selected_pair is None:
            continue
        
        source_index, destination_index = selected_pair
    
        source_route, source_station = stops[source_index]
    
        destination_route, destination_station = stops[destination_index]
    
        # Get all classes for this schedule
        inventory = inventory_by_schedule.get(
            schedule.schedule_id, []
        )
    
        classes = [
            {
                "inventory_id": item.inventory_id,
                "travel_class": item.travel_class,
                "total_seats": item.total_seats,
                "available_seats": item.available_seats,
                "fare": float(item.fare)
            }
            for item in inventory
        ]
    
        response.append({
        
            "train_id": train.train_id,
            "train_number": train.train_number,
            "train_name": train.train_name,
    
            "schedule_id": schedule.schedule_id,
            "journey_date": str(schedule.journey_date),
    
            "source": {
                "station_code": source_station.station_code,
                "station_name": source_station.station_name,
                "departure_time": str(
                    source_route.departure_time
                )
            },
    
            "destination": {
                "station_code": destination_station.station_code,
                "station_name": destination_station.station_name,
                "arrival_time": str(
                    destination_route.arrival_time
                )
            },
    
            "classes": classes
    
        })
    
    return response