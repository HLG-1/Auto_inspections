from fastapi import APIRouter
from schemas import VehicleCreate, VehicleRead

router = APIRouter()

@router.post("/", response_model=VehicleRead)
def create_vehicle(vehicle: VehicleCreate):
    # ...create vehicle logic...
    return VehicleRead(id=1, **vehicle.dict())
