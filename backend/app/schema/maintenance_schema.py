from pydantic import BaseModel

class MaintenanceCreate(BaseModel):
    vehicle_id: int
    service_type: str
    description: str
    cost: float


class MaintenanceResponse(MaintenanceCreate):
    id: int

    class Config:
        from_attributes = True