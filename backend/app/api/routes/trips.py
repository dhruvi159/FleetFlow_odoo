from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import AsyncSessionLocal
from app.schemas.trip_schema import TripCreate, TripResponse
from app.services.trip_service import create_trip, get_all_trips, update_trip_status
from app.api.deps import get_current_user

router = APIRouter()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@router.post("/", response_model=TripResponse)
async def add_trip(trip: TripCreate, db: AsyncSession = Depends(get_db), current_user = Depends(get_current_user)):
    return await create_trip(db, trip)

@router.get("/", response_model=list[TripResponse])
async def list_trips(db: AsyncSession = Depends(get_db), current_user = Depends(get_current_user)):
    return await get_all_trips(db)

@router.patch("/{trip_id}/status", response_model=TripResponse)
async def change_trip_status(trip_id: int, status: str, db: AsyncSession = Depends(get_db), current_user = Depends(get_current_user)):
    return await update_trip_status(db, trip_id, status)