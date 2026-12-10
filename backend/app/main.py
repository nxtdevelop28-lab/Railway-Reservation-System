from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth   
from .database import Base, engine
from . import models
from .routers import stations
from .routers import trains, bookings
from .routers import public_stations
from .routers import (
    auth,
    trains,
    bookings,
    stations,
    train_management,
    routes,
    schedules
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Railway Reservation API",
    description="Train ticket booking application",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4201"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(auth.router)
app.include_router(trains.router)
app.include_router(bookings.router)
app.include_router(public_stations.router)
app.include_router(stations.router)
app.include_router(train_management.router)
app.include_router(routes.router)
app.include_router(schedules.router)

@app.get("/")
def home():
    return {
        "message": "Railway Reservation API is running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}