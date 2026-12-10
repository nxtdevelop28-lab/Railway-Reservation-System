
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from ..database import get_db
from ..models import Train
from ..schemas.train import TrainCreate, TrainUpdate, TrainResponse
from .auth import require_admin

from ..models import TrainRunningDay
from ..schemas.train import RunningDaysUpdate

router = APIRouter(
    prefix="/api/admin/trains",
    tags=["Admin - Trains"]
)

from ..models import TrainRunningDay
from ..schemas.train import RunningDaysUpdate


@router.put("/{train_id}/running-days")
def update_running_days(
    train_id: int,
    request: RunningDaysUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train:
        raise HTTPException(404, "Train not found")

    if len(set(request.days)) != len(request.days):
        raise HTTPException(
            400,
            "Duplicate running days are not allowed"
        )

    if any(day < 0 or day > 6 for day in request.days):
        raise HTTPException(
            400,
            "Days must be between 0 and 6"
        )

    try:
        db.query(TrainRunningDay).filter(
            TrainRunningDay.train_id == train_id
        ).delete(synchronize_session=False)

        for day in request.days:
            db.add(
                TrainRunningDay(
                    train_id=train_id,
                    day_of_week=day
                )
            )

        db.commit()

        return {
            "message": "Running days updated",
            "train_id": train_id,
            "days": request.days
        }

    except Exception:
        db.rollback()
        raise

@router.post("/", response_model=TrainResponse)
def create_train(
    request: TrainCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    train = Train(
        train_number=request.train_number.strip(),
        train_name=request.train_name.strip(),
        is_active=request.is_active
    )

    try:
        db.add(train)
        db.commit()
        db.refresh(train)
        return train

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409,
            "Train number already exists"
        )


@router.get("/", response_model=list[TrainResponse])
def get_all_trains(
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    return db.query(Train).order_by(
        Train.train_number
    ).all()


@router.get("/{train_id}/running-days")
def get_running_days(
    train_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    days = db.query(TrainRunningDay).filter(
        TrainRunningDay.train_id == train_id
    ).order_by(
        TrainRunningDay.day_of_week
    ).all()

    return [
        day.day_of_week for day in days
    ]


@router.patch("/{train_id}", response_model=TrainResponse)
def update_train(
    train_id: int,
    request: TrainUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train:
        raise HTTPException(404, "Train not found")

    for key, value in request.model_dump(
        exclude_unset=True
    ).items():
        setattr(train, key, value)

    db.commit()
    db.refresh(train)

    return train


@router.delete("/{train_id}")
def deactivate_train(
    train_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    train = db.query(Train).filter(
        Train.train_id == train_id
    ).first()

    if not train:
        raise HTTPException(404, "Train not found")

    # Retain historical bookings and routes.
    train.is_active = False

    db.commit()

    return {
        "message": "Train deactivated successfully"
    }
