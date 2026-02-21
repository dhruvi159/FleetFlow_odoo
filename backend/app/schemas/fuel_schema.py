from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class FuelLogBase(BaseModel):
    vehicle_id: int
    liters: float
    cost: float
    date: Optional[datetime] = None

class FuelLogCreate(FuelLogBase):
    pass

class FuelLogResponse(FuelLogBase):
    id: int
    date: datetime

    class Config:
        from_attributes = True

class OperationalCostResponse(BaseModel):
    vehicle_id: int
    vehicle_name: str
    fuel_cost: float
    maintenance_cost: float
    total_cost: float
