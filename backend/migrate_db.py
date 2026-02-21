import asyncio
from app.db.session import async_engine
from sqlalchemy import text

async def migrate():
    async with async_engine.begin() as conn:
        print("Migrating tables...")
        # Maintenance logs
        await conn.execute(text("ALTER TABLE maintenance_logs ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'in_progress';"))
        await conn.execute(text("ALTER TABLE maintenance_logs ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP;"))
        
        # Trips
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'draft';"))
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS start_odometer FLOAT;"))
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS end_odometer FLOAT;"))
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT now();"))
        await conn.execute(text("ALTER TABLE trips ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP;"))
        
        print("Migration successful")

if __name__ == "__main__":
    asyncio.run(migrate())
