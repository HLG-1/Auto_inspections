from fastapi import APIRouter
from schemas import UserCreate, UserRead

router = APIRouter()

@router.post("/", response_model=UserRead)
def create_user(user: UserCreate):
    # ...create user logic...
    return UserRead(id=1, username=user.username)
