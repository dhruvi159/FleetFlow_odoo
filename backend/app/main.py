from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.session import engine
from app.db.database import Base
from app.db.base import Base

Base.metadata.create_all(bind=engine)
print(Base.metadata.tables.keys())
# IMPORTANT: import models so SQLAlchemy sees tables
from app.models import *

from app.api.routes import auth, vehicles, drivers, trips, maintenance


app = FastAPI(
    title="FleetFlow API",
    description="Modular Fleet & Logistics Management System",
    version="1.0.0"
)


# ---------- DATABASE STARTUP ----------
@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("DATABASE CONNECTED & TABLES CREATED 🚀")


# ---------- CORS ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- HEALTH CHECK ----------
@app.get("/")
async def root():
    return {"message": "FleetFlow API is running 🚚"}


# ---------- ROUTES ----------
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(vehicles.router, prefix="/vehicles", tags=["Vehicles"])
app.include_router(drivers.router, prefix="/drivers", tags=["Drivers"])
app.include_router(trips.router, prefix="/trips", tags=["Trips"])
app.include_router(maintenance.router, prefix="/maintenance", tags=["Maintenance"])