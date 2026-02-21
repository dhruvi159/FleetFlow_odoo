import asyncio
from app.db.session import async_engine
from sqlalchemy import text

async def check():
    async with async_engine.connect() as conn:
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'maintenance_logs'"))
        columns = [r[0] for r in res]
        print(f"Columns in maintenance_logs: {columns}")

if __name__ == "__main__":
    asyncio.run(check())
