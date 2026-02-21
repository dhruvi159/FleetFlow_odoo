from sqlalchemy import Column, Integer, Float, ForeignKey, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base
from app.db.base_class import Base

class Trip(Base):
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, index=True)

    # Relations
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("drivers.id"), nullable=False)

    # Cargo
    cargo_weight = Column(Float, nullable=False)

    # Locations
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)

    # Lifecycle status
    # draft → dispatched → completed → cancelled
    status = Column(String, default="draft")

    # Odometer tracking
    start_odometer = Column(Float, nullable=True)
    end_odometer = Column(Float, nullable=True)

    # timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    vehicle = relationship("Vehicle", back_populates="trips")
    driver = relationship("Driver", back_populates="trips")