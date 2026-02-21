from app.models.vehicle import Vehicle
from app.models.driver import Driver
from app.models.trip import Trip
from app.models.maintenance import MaintenanceLog
# import every model here

from sqlalchemy.orm import declarative_base

Base = declarative_base()