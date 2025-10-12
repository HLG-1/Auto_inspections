from fastapi import APIRouter
from schemas import SettingCreate, SettingRead

router = APIRouter()

@router.post("/", response_model=SettingRead)
def create_setting(setting: SettingCreate):
    # ...create setting logic...
    return SettingRead(id=1, **setting.dict())
