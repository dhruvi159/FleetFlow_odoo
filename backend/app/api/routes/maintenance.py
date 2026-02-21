from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.maintenance_schema import MaintenanceCreate, MaintenanceResponse
from app.services.maintenance_service import create_maintenance_log, get_all_maintenance_logs, complete_maintenance_log
from app.api.deps import get_current_user, check_role

router = APIRouter()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@router.post("/", response_model=MaintenanceResponse)
async def add_maintenance(
    log: MaintenanceCreate, 
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(check_role(["admin", "manager"]))
):
    return await create_maintenance_log(db, log)

@router.get("/", response_model=list[MaintenanceResponse])
async def list_maintenance(
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(get_current_user)
):
    return await get_all_maintenance_logs(db)

@router.patch("/{log_id}/complete", response_model=MaintenanceResponse)
async def finish_maintenance(
    log_id: int, 
    db: AsyncSession = Depends(get_db), 
    current_user = Depends(check_role(["admin", "manager"]))
):
    return await complete_maintenance_log(db, log_id)