from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db

from app.services.analytics_service import get_fleet_analytics, generate_payroll_csv

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/summary")
async def read_summary(db: AsyncSession = Depends(get_db)):
    return await get_fleet_analytics(db)

@router.get("/export/payroll")
async def export_payroll(db: AsyncSession = Depends(get_db)):
    csv_data = await generate_payroll_csv(db)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fleet_payroll.csv"}
    )

@router.get("/export/health")
async def export_health(db: AsyncSession = Depends(get_db)):
    # Placeholder for health audit export
    return {"message": "Health audit export coming soon"}
