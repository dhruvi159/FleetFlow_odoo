from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.vehicle_schema import VehicleCreate, VehicleResponse
from app.services.vehicle_service import create_vehicle, get_all_vehicles, get_vehicle, update_vehicle, delete_vehicle
from app.api.deps import get_current_user, check_role

router = APIRouter()

# Dependencies
admin_manager_only = Depends(check_role(["admin", "manager"]))
authorized_user = Depends(get_current_user)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


@router.post("/", response_model=VehicleResponse, dependencies=[admin_manager_only])
async def add_vehicle(vehicle: VehicleCreate, db: AsyncSession = Depends(get_db)):
    return await create_vehicle(db, vehicle)



@router.get("/", response_model=list[VehicleResponse], dependencies=[authorized_user])
async def list_vehicles(db: AsyncSession = Depends(get_db)):
    return await get_all_vehicles(db)


@router.get("/{vehicle_id}", response_model=VehicleResponse)
async def read_vehicle(vehicle_id: int, db: AsyncSession = Depends(get_db)):
    vehicle = await get_vehicle(db, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle

@router.put("/{vehicle_id}", response_model=VehicleResponse, dependencies=[admin_manager_only])
async def patch_vehicle(vehicle_id: int, vehicle: VehicleCreate, db: AsyncSession = Depends(get_db)):
    updated = await update_vehicle(db, vehicle_id, vehicle.dict())

    if not updated:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return updated

@router.delete("/{vehicle_id}", dependencies=[admin_manager_only])
async def remove_vehicle(vehicle_id: int, db: AsyncSession = Depends(get_db)):
    success = await delete_vehicle(db, vehicle_id)

    if not success:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted successfully"}
