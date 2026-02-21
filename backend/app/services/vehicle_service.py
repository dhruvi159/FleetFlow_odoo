from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.vehicle import Vehicle
from app.schemas.vehicle_schema import VehicleCreate


async def create_vehicle(db: AsyncSession, vehicle: VehicleCreate):
    new_vehicle = Vehicle(
        name=vehicle.name,
        license_plate=vehicle.license_plate,
        vehicle_type=vehicle.vehicle_type,
        max_capacity=vehicle.max_capacity,
        acquisition_cost=vehicle.acquisition_cost,
        odometer=vehicle.odometer,
        status="available"
    )

    db.add(new_vehicle)
    await db.commit()
    await db.refresh(new_vehicle)
    return new_vehicle


async def get_all_vehicles(db: AsyncSession):
    result = await db.execute(select(Vehicle))
    return result.scalars().all()

async def get_vehicle(db: AsyncSession, vehicle_id: int):
    result = await db.execute(select(Vehicle).where(Vehicle.id == vehicle_id))
    return result.scalars().first()

async def update_vehicle(db: AsyncSession, vehicle_id: int, vehicle_data: dict):
    result = await db.execute(select(Vehicle).where(Vehicle.id == vehicle_id))
    db_vehicle = result.scalars().first()
    if db_vehicle:
        for key, value in vehicle_data.items():
            setattr(db_vehicle, key, value)
        await db.commit()
        await db.refresh(db_vehicle)
    return db_vehicle

async def delete_vehicle(db: AsyncSession, vehicle_id: int):
    result = await db.execute(select(Vehicle).where(Vehicle.id == vehicle_id))
    db_vehicle = result.scalars().first()
    if db_vehicle:
        await db.delete(db_vehicle)
        await db.commit()
        return True
    return False
