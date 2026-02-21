from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.vehicle_schema import VehicleCreate, VehicleResponse
from app.services.vehicle_service import create_vehicle, get_all_vehicles

router = APIRouter()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


@router.post("/", response_model=VehicleResponse)
async def add_vehicle(vehicle: VehicleCreate, db: AsyncSession = Depends(get_db)):
    return await create_vehicle(db, vehicle)


@router.get("/", response_model=list[VehicleResponse])
async def list_vehicles(db: AsyncSession = Depends(get_db)):
    return await get_all_vehicles(db)