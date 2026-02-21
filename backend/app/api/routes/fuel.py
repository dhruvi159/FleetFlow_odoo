from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.fuel_schema import FuelLogCreate, FuelLogResponse, OperationalCostResponse
from app.services.fuel_service import create_fuel_log, get_all_fuel_logs, get_operational_costs
from app.api.deps import get_current_user, check_role

router = APIRouter()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@router.post("/", response_model=FuelLogResponse)
async def add_fuel_log(
    log: FuelLogCreate, 
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(check_role(["admin", "manager", "staff"]))
):
    return await create_fuel_log(db, log)

@router.get("/", response_model=list[FuelLogResponse])
async def list_fuel_logs(
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(get_current_user)
):
    return await get_all_fuel_logs(db)

@router.get("/costs/{vehicle_id}", response_model=OperationalCostResponse)
async def view_operational_costs(
    vehicle_id: int, 
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(get_current_user)
):
    return await get_operational_costs(db, vehicle_id)
