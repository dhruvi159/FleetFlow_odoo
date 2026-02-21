from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import engine, async_engine, AsyncSessionLocal
from app.db.base import Base

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


# IMPORTANT: import models so SQLAlchemy sees tables
from app.models import *

# Create tables synchronously at startup if needed, or rely on the async startup
# Base.metadata.create_all(bind=engine)
# print(Base.metadata.tables.keys())


from app.api.routes import auth, vehicles, drivers, trips, maintenance, fuel, analytics



app = FastAPI(
    title="FleetFlow API",
    description="Modular Fleet & Logistics Management System",
    version="1.0.0"
)


# ---------- DATABASE STARTUP ----------
@app.on_event("startup")
async def on_startup():
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Initialize admin user
    from app.services.user_service import init_admin
    async with AsyncSessionLocal() as session:
        await init_admin(session)
        
    print("DATABASE CONNECTED & TABLES CREATED 🚀")




# ---------- CORS ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- STATS ----------
@app.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import func
    from app.models.vehicle import Vehicle
    from app.models.driver import Driver
    from app.models.trip import Trip
    from app.models.maintenance import MaintenanceLog

    
    vehicle_count = await db.execute(select(func.count(Vehicle.id)))
    driver_count = await db.execute(select(func.count(Driver.id)))
    trip_count = await db.execute(select(func.count(Trip.id)))
    maintenance_count = await db.execute(select(func.count(MaintenanceLog.id)))
    
    return {
        "vehicles": vehicle_count.scalar(),
        "drivers": driver_count.scalar(),
        "trips": trip_count.scalar(),
        "maintenance": maintenance_count.scalar()
    }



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
app.include_router(fuel.router, prefix="/fuel", tags=["Fuel"])
app.include_router(analytics.router)

