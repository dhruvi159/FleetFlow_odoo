from sqlalchemy import Column, Integer, Float, ForeignKey, DateTime, String
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base
from app.db.base import Base

class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"

    id = Column(Integer, primary_key=True, index=True)

    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)

    service_type = Column(String, nullable=False)   # oil_change, repair, tire, etc
    description = Column(String, nullable=False)
    cost = Column(Float, nullable=False)
    status = Column(String, default="in_progress") # in_progress, completed
    
    date = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)


    vehicle = relationship("Vehicle", back_populates="maintenance_logs")