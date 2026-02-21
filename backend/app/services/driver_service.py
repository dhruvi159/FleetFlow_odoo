from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.driver import Driver
from app.schemas.drivers_schema import DriverCreate

async def create_driver(db: AsyncSession, driver: DriverCreate):
    new_driver = Driver(
        name=driver.name,
        license_category=driver.license_category,
        license_expiry=driver.license_expiry,
        status="available"
    )
    db.add(new_driver)
    await db.commit()
    await db.refresh(new_driver)
    return new_driver

async def get_all_drivers(db: AsyncSession):
    result = await db.execute(select(Driver))
    return result.scalars().all()

async def get_driver(db: AsyncSession, driver_id: int):
    result = await db.execute(select(Driver).where(Driver.id == driver_id))
    return result.scalars().first()

async def update_driver(db: AsyncSession, driver_id: int, driver_data: dict):
    result = await db.execute(select(Driver).where(Driver.id == driver_id))
    db_driver = result.scalars().first()
    if db_driver:
        for key, value in driver_data.items():
            setattr(db_driver, key, value)
        await db.commit()
        await db.refresh(db_driver)
    return db_driver

async def delete_driver(db: AsyncSession, driver_id: int):
    result = await db.execute(select(Driver).where(Driver.id == driver_id))
    db_driver = result.scalars().first()
    if db_driver:
        await db.delete(db_driver)
        await db.commit()
        return True
    return False
