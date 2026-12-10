
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Train, TrainRoute, Station
from ..schemas.train import RouteStopCreate, RouteStopResponse
from .auth import require_admin

router = APIRouter(
    prefix="/api/admin/trains",
    tags=["Admin - Train Routes"]
)


@router.post(
    "/{train_id}/routes",
    response_model=RouteStopResponse
)
def add_route_stop(
    train_id: int,
    request: RouteStopCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train:
        raise HTTPException(404, "Train not found")

    station = db.query(Station).filter(
        Station.station_id == request.station_id
    ).first()

    if not station:
        raise HTTPException(404, "Station not found")

    existing = db.query(TrainRoute).filter(
        TrainRoute.train_id == train_id,
        TrainRoute.stop_number == request.stop_number
    ).first()

    if existing:
        raise HTTPException(
            409,
            "Stop number already exists"
        )

    route = TrainRoute(
        train_id=train_id,
        station_id=request.station_id,
        stop_number=request.stop_number,
        arrival_time=request.arrival_time,
        departure_time=request.departure_time,
        day_number=request.day_number
    )

    db.add(route)
    db.commit()
    db.refresh(route)

    return route


@router.get(
    "/{train_id}/routes",
    response_model=list[RouteStopResponse]
)
def get_train_routes(
    train_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train:
        raise HTTPException(404, "Train not found")

    return db.query(TrainRoute).filter(
        TrainRoute.train_id == train_id
    ).order_by(
        TrainRoute.stop_number
    ).all()


@router.delete("/{train_id}/routes/{route_id}")
def delete_route_stop(
    train_id: int,
    route_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    route = db.query(TrainRoute).filter(
        TrainRoute.train_id == train_id,
        TrainRoute.route_id == route_id
    ).first()

    if not route:
        raise HTTPException(404, "Route stop not found")

    db.delete(route)
    db.commit()

    return {"message": "Route stop deleted"}
