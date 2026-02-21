from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MaintenanceBase(BaseModel):
    vehicle_id: int
    service_type: str
    description: str
    cost: float

class MaintenanceCreate(MaintenanceBase):
    pass

class MaintenanceResponse(MaintenanceBase):
    id: int
    status: str
    date: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True