from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.maintenance import MaintenanceLog
from app.models.vehicle import Vehicle
from app.schemas.maintenance_schema import MaintenanceCreate
from fastapi import HTTPException
from datetime import datetime

async def create_maintenance_log(db: AsyncSession, log_in: MaintenanceCreate):
    # 1. Verify vehicle exists
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == log_in.vehicle_id))
    vehicle = v_result.scalars().first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    # 2. Update vehicle status to 'in_shop'
    vehicle.status = "in_shop"
    
    # 3. Create log
    new_log = MaintenanceLog(**log_in.dict(), status="in_progress")
    db.add(new_log)
    
    await db.commit()
    await db.refresh(new_log)
    return new_log

async def get_all_maintenance_logs(db: AsyncSession):
    result = await db.execute(select(MaintenanceLog).order_by(MaintenanceLog.date.desc()))
    return result.scalars().all()

async def complete_maintenance_log(db: AsyncSession, log_id: int):
    result = await db.execute(select(MaintenanceLog).where(MaintenanceLog.id == log_id))
    log = result.scalars().first()
    if not log:
        raise HTTPException(status_code=404, detail="Maintenance log not found")
        
    if log.status == "completed":
        return log

    # 1. Update log status
    log.status = "completed"
    log.completed_at = datetime.utcnow()
    
    # 2. Update vehicle status back to 'available'
    v_result = await db.execute(select(Vehicle).where(Vehicle.id == log.vehicle_id))
    vehicle = v_result.scalars().first()
    if vehicle:
        vehicle.status = "available"
        
    await db.commit()
    await db.refresh(log)
    return log
