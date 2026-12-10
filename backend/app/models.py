from sqlalchemy import (
    Column, Integer, String, Boolean,
    ForeignKey, Date, Time, Numeric,
    DateTime, UniqueConstraint, CheckConstraint)
from sqlalchemy import SmallInteger
from sqlalchemy.orm import relationship;
from sqlalchemy.sql import func;
from .database import Base;


class Station(Base):
    __tablename__ = "stations"
    __table_args__ = {"schema": "railway"}

    station_id = Column(Integer, primary_key=True)
    station_code = Column(String(10), unique=True)
    station_name = Column(String(100))
    city = Column(String(100))
    state = Column(String(100))
    train_routes = relationship(
        "TrainRoute",
        back_populates="station"
    )

class Train(Base):
    __tablename__ = "trains"
    __table_args__ = {"schema": "railway"}

    train_id = Column(Integer, primary_key=True)
    train_number = Column(String(10), unique=True)
    train_name = Column(String(150))
    is_active = Column(Boolean, default=True)


class TrainRoute(Base):
    __tablename__ = "train_routes"
    __table_args__ = {"schema": "railway"}

    route_id = Column(Integer, primary_key=True)
    train_id = Column(
        Integer,
        ForeignKey("railway.trains.train_id")
    )
    station_id = Column(
        Integer,
        ForeignKey("railway.stations.station_id")
    )
    stop_number = Column(Integer)
    arrival_time = Column(Time)
    departure_time = Column(Time)
    day_number = Column(Integer, default=1)
    station = relationship(
        "Station",
        back_populates="train_routes"
    )

class TrainSchedule(Base):
    __tablename__ = "train_schedules"
    __table_args__ = {"schema": "railway"}

    schedule_id = Column(Integer, primary_key=True)
    train_id = Column(
        Integer,
        ForeignKey("railway.trains.train_id")
    )
    journey_date = Column(Date)


class SeatInventory(Base):
    __tablename__ = "seat_inventory"
    __table_args__ = (
        UniqueConstraint(
            "schedule_id", "travel_class"
        ),
        CheckConstraint(
            "available_seats >= 0 AND "
            "available_seats <= total_seats"
        ),
        {"schema": "railway"}
    )

    inventory_id = Column(Integer, primary_key=True)
    schedule_id = Column(
        Integer,
        ForeignKey("railway.train_schedules.schedule_id")
    )
    travel_class = Column(String(10))
    total_seats = Column(Integer)
    available_seats = Column(Integer)
    fare = Column(Numeric(10, 2))


class User(Base):
    __tablename__ = "users"
    __table_args__ = {"schema": "railway"}

    user_id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150), nullable=False)

    email = Column(
        String(150),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(String, nullable=False)

    phone = Column(String(15))

    role = Column(
        String(20),
        default="USER",
        nullable=False
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )



class Booking(Base):
    __tablename__ = "bookings"
    __table_args__ = {"schema": "railway"}

    booking_id = Column(Integer, primary_key=True)
    pnr = Column(String(15), unique=True)
    user_id = Column(Integer, ForeignKey("railway.users.user_id"))
    schedule_id = Column(
        Integer,
        ForeignKey("railway.train_schedules.schedule_id")
    )
    travel_class = Column(String(10))
    total_fare = Column(Numeric(10, 2))
    booking_status = Column(String(20), default="CONFIRMED")
    booking_date = Column(DateTime, server_default=func.now())


class Passenger(Base):
    __tablename__ = "passengers"
    __table_args__ = {"schema": "railway"}

    passenger_id = Column(Integer, primary_key=True)
    booking_id = Column(
        Integer,
        ForeignKey("railway.bookings.booking_id")
    )

    passenger_name = Column(String(150))
    age = Column(Integer)
    gender = Column(String(10))
    seat_number = Column(String(10))


class TrainRunningDay(Base):
    __tablename__ = "train_running_days"
    __table_args__ = (
        UniqueConstraint(
            "train_id",
            "day_of_week",
            name="uq_train_running_day"
        ),
        CheckConstraint(
            "day_of_week BETWEEN 0 AND 6",
            name="chk_running_day"
        ),
        {"schema": "railway"}
    )

    running_day_id = Column(Integer, primary_key=True)

    train_id = Column(
        Integer,
        ForeignKey(
            "railway.trains.train_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    day_of_week = Column(SmallInteger, nullable=False)
