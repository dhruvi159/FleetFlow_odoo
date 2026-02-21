from sqlalchemy import Column, Integer, String, Date, Float
from sqlalchemy.orm import relationship
from app.db.database import Base
from app.db.base import Base


class Driver(Base):
    __tablename__ = "drivers"

    id = Column(Integer, primary_key=True, index=True)

    # Basic Info
    name = Column(String, nullable=False)

    # License info
    license_category = Column(String, nullable=False)  # truck / van / bike
    license_expiry = Column(Date, nullable=False)

    # Performance & safety
    safety_score = Column(Float, default=100)

    # Status: available, on_trip, off_duty, suspended
    status = Column(String, default="available")

    # Relationships
    trips = relationship("Trip", back_populates="driver")