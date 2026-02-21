from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.models.vehicle import Vehicle
from app.models.trip import Trip
from app.models.maintenance import MaintenanceLog
from app.models.fuel import FuelLog
import io
import csv

async def get_fleet_analytics(db: AsyncSession):
    # 1. Total Fleet stats
    vehicles_res = await db.execute(select(Vehicle))
    vehicles = vehicles_res.scalars().all()
    
    total_acquisition = sum(v.acquisition_cost for v in vehicles)
    
    # Fuel Efficiency: total distance / total liters
    # We'll get total distance from trips and total fuel from fuel logs
    trips_res = await db.execute(select(Trip))
    trips = trips_res.scalars().all()
    print(f"DEBUG: Found {len(trips)} trips. Calculating distance...")
    total_distance = sum((t.end_odometer - t.start_odometer) for t in trips if t.end_odometer is not None and t.start_odometer is not None)
    
    fuel_res = await db.execute(select(func.sum(FuelLog.liters)))
    total_liters = fuel_res.scalar() or 0
    print(f"DEBUG: Distance={total_distance}, Liters={total_liters}")

    
    fuel_efficiency = total_distance / total_liters if total_liters > 0 else 0
    
    # Financials
    maintenance_res = await db.execute(select(func.sum(MaintenanceLog.cost)))
    total_maintenance = maintenance_res.scalar() or 0
    
    fuel_cost_res = await db.execute(select(func.sum(FuelLog.cost)))
    total_fuel_cost = fuel_cost_res.scalar() or 0
    
    # Assuming Revenue = weight * 100 for now
    total_revenue = sum(t.cargo_weight * 100 for t in trips if t.status == 'completed')
    
    total_profit = total_revenue - (total_maintenance + total_fuel_cost)
    fleet_roi = (total_profit / total_acquisition * 100) if total_acquisition > 0 else 0
    
    return {
        "total_vehicles": len(vehicles),
        "total_distance": round(total_distance, 2),
        "total_liters": round(total_liters, 2),
        "fuel_efficiency": round(fuel_efficiency, 2), # km/L
        "total_revenue": round(total_revenue, 2),
        "total_maintenance": round(total_maintenance, 2),
        "total_fuel_cost": round(total_fuel_cost, 2),
        "total_profit": round(total_profit, 2),
        "fleet_roi": round(fleet_roi, 2)
    }

async def get_vehicle_rankings(db: AsyncSession):
    # ROI per vehicle
    vehicles_res = await db.execute(select(Vehicle))
    vehicles = vehicles_res.scalars().all()
    
    trips_res = await db.execute(select(Trip))
    trips = trips_res.scalars().all()
    
    results = []
    for v in vehicles:
        v_trips = [t for t in trips if t.vehicle_id == v.id]

        # Actually better to query per vehicle or join
        pass

    # Let's do a more efficient join query instead
    # ... but for now, let's keep it simple and just do the fleet summary first.
    return []

async def generate_payroll_csv(db: AsyncSession):
    from app.models.driver import Driver
    drivers_res = await db.execute(select(Driver))
    drivers = drivers_res.scalars().all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Driver ID", "Name", "Trips Completed", "Revenue Generated", "Estimated Payroll"])
    
    for d in drivers:
        # Get completed trips for driver
        trips_res = await db.execute(select(Trip).where(Trip.driver_id == d.id, Trip.status == 'completed'))
        d_trips = trips_res.scalars().all()
        count = len(d_trips)
        revenue = sum(t.cargo_weight * 100 for t in d_trips)
        payroll = revenue * 0.1 # 10% commission
        writer.writerow([d.id, d.name, count, revenue, payroll])
        
    return output.getvalue()