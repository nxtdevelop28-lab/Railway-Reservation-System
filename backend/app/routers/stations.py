
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from ..database import get_db
from ..models import Station
from ..schemas.train import StationCreate, StationResponse
from .auth import require_admin

router = APIRouter(
    prefix="/api/admin/stations",
    tags=["Admin - Stations"]
)


@router.post("/", response_model=StationResponse)
def create_station(
    request: StationCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    code = request.station_code.strip().upper()

    existing = db.query(Station).filter(
        Station.station_code == code
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Station code already exists"
        )

    station = Station(
        station_code=code,
        station_name=request.station_name.strip(),
        city=request.city.strip(),
        state=request.state.strip()
    )

    try:
        db.add(station)
        db.commit()
        db.refresh(station)
        return station
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Station already exists"
        )


@router.get("/", response_model=list[StationResponse])
def get_stations(
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    return db.query(Station).order_by(
        Station.station_name
    ).all()


@router.get("/{station_id}", response_model=StationResponse)
def get_station(
    station_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    station = db.query(Station).filter(
        Station.station_id == station_id
    ).first()

    if not station:
        raise HTTPException(404, "Station not found")

    return station


@router.put("/{station_id}", response_model=StationResponse)
def update_station(
    station_id: int,
    request: StationCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    station = db.query(Station).filter(
        Station.station_id == station_id
    ).first()

    if not station:
        raise HTTPException(404, "Station not found")

    station.station_code = request.station_code.strip().upper()
    station.station_name = request.station_name.strip()
    station.city = request.city.strip()
    station.state = request.state.strip()

    try:
        db.commit()
        db.refresh(station)
        return station
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409,
            "Station code already belongs to another station"
        )


@router.delete("/{station_id}")
def delete_station(
    station_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    station = db.query(Station).filter(
        Station.station_id == station_id
    ).first()

    if not station:
        raise HTTPException(404, "Station not found")

    # Don't delete a station used in a train route.
    if station.train_routes:
        raise HTTPException(
            409,
            "Cannot delete a station used in train routes"
        )

    db.delete(station)
    db.commit()

    return {"message": "Station deleted successfully"}
