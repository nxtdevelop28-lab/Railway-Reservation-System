from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field


class PassengerCreate(BaseModel):
    passenger_name: str
    age: int = Field(gt=0, le=120)
    gender: str


class BookingCreate(BaseModel):
    user_id: int
    schedule_id: int
    travel_class: str
    passengers: list[PassengerCreate] = Field(
        min_length=1,
        max_length=6
    )


class TrainSearch(BaseModel):
    source_code: str
    destination_code: str
    journey_date: date