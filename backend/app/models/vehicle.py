from sqlalchemy import Column, Integer, String, Float
from sqlalchemy.orm import relationship
from app.db.database import Base
from app.db.base import Base

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)

    # Basic Info
    name = Column(String, nullable=False)
    license_plate = Column(String, unique=True, nullable=False)
    vehicle_type = Column(String, nullable=False)  # truck / van / bike

    # Capacity & cost
    max_capacity = Column(Float, nullable=False)
    acquisition_cost = Column(Float, nullable=False)

    # Tracking
    odometer = Column(Float, nullable=False)
    status = Column(String, default="available")  # available, on_trip, in_shop, retired

    # Relationships
    trips = relationship("Trip", back_populates="vehicle")
    maintenance_logs = relationship("MaintenanceLog", back_populates="vehicle")
    fuel_logs = relationship("FuelLog", back_populates="vehicle")