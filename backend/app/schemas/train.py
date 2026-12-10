
from datetime import date, time
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

# STATION SCHEMAS

class StationCreate(BaseModel):
    station_code: str = Field(min_length=2, max_length=10)
    station_name: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=2, max_length=100)


class StationResponse(StationCreate):
    station_id: int

    model_config = ConfigDict(from_attributes=True)


# TRAIN SCHEMAS

class TrainCreate(BaseModel):
    train_number: str = Field(min_length=1, max_length=10)
    train_name: str = Field(min_length=2, max_length=150)
    is_active: bool = True


class TrainUpdate(BaseModel):
    train_name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150
    )
    is_active: Optional[bool] = None


class TrainResponse(TrainCreate):
    train_id: int

    model_config = ConfigDict(from_attributes=True)


# ROUTE SCHEMAS

class RouteStopCreate(BaseModel):
    station_id: int
    stop_number: int = Field(ge=1)
    arrival_time: Optional[time] = None
    departure_time: Optional[time] = None
    day_number: int = Field(default=1, ge=1)


class RouteStopResponse(RouteStopCreate):
    route_id: int
    train_id: int

    model_config = ConfigDict(from_attributes=True)


# RUNNING DAY SCHEMA

class RunningDaysUpdate(BaseModel):
    days: list[int] = Field(min_length=1, max_length=7)


# SCHEDULE SCHEMAS

class ScheduleGenerate(BaseModel):
    start_date: date
    end_date: date

    # Classes and initial fares configured by admin.
    classes: dict[str, Decimal]

    # Seat capacity per class.
    capacities: dict[str, int]


class ScheduleResponse(BaseModel):
    schedule_id: int
    train_id: int
    journey_date: date

    model_config = ConfigDict(from_attributes=True)
