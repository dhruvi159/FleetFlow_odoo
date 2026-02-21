import asyncio
from app.db.session import async_engine
from sqlalchemy import text
from app.db.base import Base
# Import all models to ensure they are registered with Base
from app.models.vehicle import Vehicle
from app.models.driver import Driver
from app.models.trip import Trip
from app.models.maintenance import MaintenanceLog
from app.models.fuel import FuelLog

async def migrate():
    async with async_engine.begin() as conn:
        print("Ensuring all tables exist...")
        await conn.run_sync(Base.metadata.create_all)
        
        print("Patching columns...")
        # Maintenance logs
        await conn.execute(text("ALTER TABLE maintenance_logs ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'in_progress';"))
        await conn.execute(text("ALTER TABLE maintenance_logs ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP;"))
        
        # Trips
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'draft';"))
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT now();"))
        
        # Fuel Logs (ensure they have correct columns if they were created manually before)
        await conn.execute(text("ALTER TABLE fuel_logs ADD COLUMN IF NOT EXISTS liters FLOAT;"))
        await conn.execute(text("ALTER TABLE fuel_logs ADD COLUMN IF NOT EXISTS cost FLOAT;"))
        await conn.execute(text("ALTER TABLE fuel_logs ADD COLUMN IF NOT EXISTS date TIMESTAMP DEFAULT now();"))
        
        print("Migration successful")

if __name__ == "__main__":
    asyncio.run(migrate())
