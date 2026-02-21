from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.drivers_schema import DriverCreate, DriverResponse
from app.services.driver_service import create_driver, get_all_drivers, get_driver, update_driver, delete_driver

router = APIRouter()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@router.post("/", response_model=DriverResponse)
async def add_driver(driver: DriverCreate, db: AsyncSession = Depends(get_db)):
    return await create_driver(db, driver)

@router.get("/", response_model=list[DriverResponse])
async def list_drivers(db: AsyncSession = Depends(get_db)):
    return await get_all_drivers(db)

@router.get("/{driver_id}", response_model=DriverResponse)
async def read_driver(driver_id: int, db: AsyncSession = Depends(get_db)):
    driver = await get_driver(db, driver_id)
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver

@router.put("/{driver_id}", response_model=DriverResponse)
async def patch_driver(driver_id: int, driver: DriverCreate, db: AsyncSession = Depends(get_db)):
    updated = await update_driver(db, driver_id, driver.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Driver not found")
    return updated

@router.delete("/{driver_id}")
async def remove_driver(driver_id: int, db: AsyncSession = Depends(get_db)):
    success = await delete_driver(db, driver_id)
    if not success:
        raise HTTPException(status_code=404, detail="Driver not found")
    return {"message": "Driver deleted successfully"}

@router.patch("/{driver_id}/status", response_model=DriverResponse)
async def update_status(driver_id: int, status: str, db: AsyncSession = Depends(get_db)):
    updated = await update_driver(db, driver_id, {"status": status})
    if not updated:
        raise HTTPException(status_code=404, detail="Driver not found")
    return updated

@router.get("/{driver_id}/performance")
async def read_performance(driver_id: int, db: AsyncSession = Depends(get_db)):
    from app.services.driver_service import get_driver_performance
    return await get_driver_performance(db, driver_id)

