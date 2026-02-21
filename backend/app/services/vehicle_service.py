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