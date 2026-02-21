from pydantic import BaseModel
from datetime import date

class DriverBase(BaseModel):
    name: str
    license_category: str
    license_expiry: date


class DriverCreate(DriverBase):
    pass


class DriverResponse(DriverBase):
    id: int
    safety_score: float
    status: str

    class Config:
        from_attributes = True