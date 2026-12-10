
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Station

router = APIRouter(
    prefix="/api/stations",
    tags=["Public Stations"]
)


@router.get("/search")
def search_stations(
    q: str = "",
    db: Session = Depends(get_db)
):
    query = db.query(Station)

    if q.strip():
        search = f"%{q.strip()}%"
        query = query.filter(
            (Station.station_code.ilike(search)) |
            (Station.station_name.ilike(search)) |
            (Station.city.ilike(search))
        )

    stations = (
        query
        .order_by(Station.station_name)
        .limit(20)
        .all()
    )

    return [
        {
            "station_id": station.station_id,
            "station_code": station.station_code,
            "station_name": station.station_name,
            "city": station.city,
            "state": station.state
        }
        for station in stations
    ]
