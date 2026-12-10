
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import TrainSchedule, SeatInventory
from ..schemas.train import ScheduleGenerate
from ..services.schedule_service import generate_schedules
from .auth import require_admin

router = APIRouter(
    prefix="/api/admin/schedules",
    tags=["Admin - Schedules"]
)


@router.post("/generate/{train_id}")
def create_schedules(
    train_id: int,
    request: ScheduleGenerate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    try:
        return generate_schedules(
            db=db,
            train_id=train_id,
            start_date=request.start_date,
            end_date=request.end_date,
            classes=request.classes,
            capacities=request.capacities
        )

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            500,
            "Schedule generation failed"
        )


@router.get("/{train_id}")
def get_schedules(
    train_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    schedules = db.query(TrainSchedule).filter(
        TrainSchedule.train_id == train_id
    ).order_by(
        TrainSchedule.journey_date
    ).all()

    return [
        {
            "schedule_id": schedule.schedule_id,
            "train_id": schedule.train_id,
            "journey_date": schedule.journey_date,
            "inventory": [
                {
                    "class": item.travel_class,
                    "total_seats": item.total_seats,
                    "available_seats": item.available_seats,
                    "fare": float(item.fare)
                }
                for item in db.query(SeatInventory).filter(
                    SeatInventory.schedule_id == schedule.schedule_id
                ).all()
            ]
        }
        for schedule in schedules
    ]
