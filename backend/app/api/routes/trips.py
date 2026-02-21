from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def list_trips():
    return {"trips": "endpoint ready"}