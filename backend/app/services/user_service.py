from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.schemas.user_schema import UserCreate
from app.core.security import get_password_hash

async def get_user_by_username(db: AsyncSession, username: str):
    result = await db.execute(select(User).where(User.username == username))
    return result.scalars().first()

async def create_user(db: AsyncSession, user_in: UserCreate):
    db_user = User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user

async def init_admin(db: AsyncSession):
    # Check if admin exists
    admin = await get_user_by_username(db, "admin")
    if not admin:
        admin_in = UserCreate(
            username="admin",
            password="adminpassword",
            role="admin",
            email="admin@fleetflow.com"
        )
        await create_user(db, admin_in)
        print("ADMIN USER CREATED: admin / adminpassword")
