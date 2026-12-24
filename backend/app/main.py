from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import (
    auth,
    bookings,
    public_stations,
    routes,
    schedules,
    stations,
    train_management,
    trains,
)

# Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Railway Reservation API",
    description="Train ticket booking application",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://railease-bay.vercel.app", "https://frontend-production-9038491a.up.railway.app", "http://localhost:4201"],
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
