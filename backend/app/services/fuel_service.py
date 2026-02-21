from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.fuel import FuelLog
from app.models.maintenance import MaintenanceLog
from app.models.vehicle import Vehicle
from app.schemas.fuel_schema import FuelLogCreate
from fastapi import HTTPException

async def create_fuel_log(db: AsyncSession, log_in: FuelLogCreate):
    # Verify vehicle exists
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == log_in.vehicle_id))
    if not v_result.scalars().first():
        raise HTTPException(status_code=404, detail="Vehicle not found")
        
    new_log = FuelLog(**log_in.dict())
    db.add(new_log)
    await db.commit()
    await db.refresh(new_log)
    return new_log

async def get_all_fuel_logs(db: AsyncSession):
    result = await db.execute(select(FuelLog).order_by(FuelLog.date.desc()))
    return result.scalars().all()

async def get_operational_costs(db: AsyncSession, vehicle_id: int):
    # Verify vehicle
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == vehicle_id))
    vehicle = v_result.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
        
    # Get Fuel costs
    f_result = await db.execute(select(func.sum(FuelLog.cost)).where(FuelLog.vehicle_id == vehicle_id))
    fuel_total = f_result.scalar() or 0.0
    
    # Get Maintenance costs
    m_result = await db.execute(select(func.sum(MaintenanceLog.cost)).where(MaintenanceLog.vehicle_id == vehicle_id))
    maintenance_total = m_result.scalar() or 0.0
    
    return {
        "vehicle_id": vehicle_id,
        "vehicle_name": vehicle.name,
        "fuel_cost": fuel_total,
        "maintenance_cost": maintenance_total,
        "total_cost": fuel_total + maintenance_total
    }
