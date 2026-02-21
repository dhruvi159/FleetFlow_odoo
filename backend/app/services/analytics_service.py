from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.vehicle import Vehicle
from app.models.trip import Trip
from app.models.maintenance import MaintenanceLog
from app.models.fuel import FuelLog


# --------------------------------------------------
# UTILIZATION RATE
# (vehicles currently on trip / total vehicles) * 100
# --------------------------------------------------
async def fleet_utilization(db: AsyncSession):
    total_q = await db.execute(select(func.count(Vehicle.id)))
    total = total_q.scalar() or 0

    active_q = await db.execute(
        select(func.count(Vehicle.id)).where(Vehicle.status == "on_trip")
    )
    active = active_q.scalar() or 0

    if total == 0:
        return {"utilization_rate": 0}

    utilization = (active / total) * 100
    return {"utilization_rate": round(utilization, 2)}


# --------------------------------------------------
# FUEL EFFICIENCY PER VEHICLE
# distance / liters
# --------------------------------------------------
async def fuel_efficiency(db: AsyncSession, vehicle_id: int):

    # total distance
    distance_q = await db.execute(
        select(func.sum(Trip.end_odometer - Trip.start_odometer))
        .where(Trip.vehicle_id == vehicle_id)
        .where(Trip.status == "completed")
    )
    total_distance = distance_q.scalar() or 0

    # total fuel
    fuel_q = await db.execute(
        select(func.sum(FuelLog.liters))
        .where(FuelLog.vehicle_id == vehicle_id)
    )
    total_liters = fuel_q.scalar() or 0

    if total_liters == 0:
        return {"fuel_efficiency": 0}

    efficiency = total_distance / total_liters
    return {"fuel_efficiency_km_per_l": round(efficiency, 2)}


# --------------------------------------------------
# VEHICLE ROI
# (Revenue - (Maintenance + Fuel)) / Acquisition Cost
# --------------------------------------------------
async def vehicle_roi(db: AsyncSession, vehicle_id: int):

    # revenue = total distance * fixed rate (demo assumption)
    revenue_rate_per_km = 20

    distance_q = await db.execute(
        select(func.sum(Trip.end_odometer - Trip.start_odometer))
        .where(Trip.vehicle_id == vehicle_id)
        .where(Trip.status == "completed")
    )
    total_distance = distance_q.scalar() or 0
    revenue = total_distance * revenue_rate_per_km

    # maintenance cost
    maintenance_q = await db.execute(
        select(func.sum(MaintenanceLog.cost))
        .where(MaintenanceLog.vehicle_id == vehicle_id)
    )
    maintenance_cost = maintenance_q.scalar() or 0

    # fuel cost
    fuel_q = await db.execute(
        select(func.sum(FuelLog.cost))
        .where(FuelLog.vehicle_id == vehicle_id)
    )
    fuel_cost = fuel_q.scalar() or 0

    # acquisition cost
    vehicle_q = await db.execute(
        select(Vehicle.acquisition_cost).where(Vehicle.id == vehicle_id)
    )
    acquisition_cost = vehicle_q.scalar() or 1

    roi = (revenue - (maintenance_cost + fuel_cost)) / acquisition_cost

    return {
        "vehicle_id": vehicle_id,
        "revenue": revenue,
        "maintenance_cost": maintenance_cost,
        "fuel_cost": fuel_cost,
        "roi": round(roi, 3)
    }