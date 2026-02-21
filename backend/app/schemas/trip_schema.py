from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TripBase(BaseModel):
    vehicle_id: int
    driver_id: int
    cargo_weight: float
    origin: str
    destination: str

class TripCreate(TripBase):
    pass

class TripUpdate(BaseModel):
    status: Optional[str] = None
    end_odometer: Optional[float] = None
    completed_at: Optional[datetime] = None

class TripResponse(TripBase):
    id: int
    status: str
    start_odometer: Optional[float]
    end_odometer: Optional[float]
    created_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True
