from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.trip import Trip
from app.models.vehicle import Vehicle
from app.models.driver import Driver
from app.schemas.trip_schema import TripCreate
from fastapi import HTTPException
from datetime import datetime

async def create_trip(db: AsyncSession, trip_in: TripCreate):
    # 1. Check vehicle capacity
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == trip_in.vehicle_id))
    vehicle = v_result.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    if trip_in.cargo_weight > vehicle.max_capacity:
        raise HTTPException(
            status_code=400, 
            detail=f"Cargo weight ({trip_in.cargo_weight}T) exceeds vehicle capacity ({vehicle.max_capacity}T)"
        )

    # 2. Check if vehicle/driver available (basic check)
    if vehicle.status != "available":
        raise HTTPException(status_code=400, detail="Vehicle is currently busy")
        
    d_result = await db.execute(select(Driver).where(Driver.id == trip_in.driver_id))
    driver = d_result.scalars().first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
        
    if driver.status != "available":
        raise HTTPException(status_code=400, detail="Driver is not available")
        
    # Compliance: License expiry tracking
    if driver.license_expiry < datetime.now().date():
        raise HTTPException(
            status_code=400, 
            detail=f"Compliance Error: Driver license expired on {driver.license_expiry}. Assignment blocked."
        )


    # 3. Create trip
    new_trip = Trip(
        **trip_in.dict(),
        status="draft",
        start_odometer=vehicle.odometer
    )
    db.add(new_trip)
    await db.commit()
    await db.refresh(new_trip)
    return new_trip

async def get_all_trips(db: AsyncSession):
    result = await db.execute(select(Trip).order_by(Trip.created_at.desc()))
    return result.scalars().all()

async def update_trip_status(db: AsyncSession, trip_id: int, status: str):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalars().first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    trip.status = status
    
    # Update vehicle/driver status based on trip lifecycle
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == trip.vehicle_id))
    vehicle = v_result.scalars().first()
    d_result = await db.execute(select(Driver).where(Driver.id == trip.driver_id))
    driver = d_result.scalars().first()

    if status == "dispatched":
        if vehicle: vehicle.status = "on_trip"
        if driver: driver.status = "on_trip"
    elif status == "completed" or status == "cancelled":
        if vehicle: vehicle.status = "available"
        if driver: driver.status = "available"
        if status == "completed":
            trip.completed_at = datetime.utcnow()

    await db.commit()
    await db.refresh(trip)
    return trip