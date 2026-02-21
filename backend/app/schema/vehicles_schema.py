from pydantic import BaseModel
from typing import Optional

# Shared properties
class VehicleBase(BaseModel):
    name: str
    license_plate: str
    vehicle_type: str
    max_capacity: float
    acquisition_cost: float
    odometer: float


# Request body (POST)
class VehicleCreate(VehicleBase):
    pass


# Response body (GET)
class VehicleResponse(VehicleBase):
    id: int
    status: str

    class Config:
        from_attributes = True