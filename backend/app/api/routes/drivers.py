from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def list_drivers():
    return {"drivers": "endpoint ready"}