from fastapi import APIRouter
from schemas import AppointmentCreate, AppointmentRead

router = APIRouter()

@router.post("/", response_model=AppointmentRead)
def create_appointment(appointment: AppointmentCreate):
    # ...create appointment logic...
    return AppointmentRead(id=1, status=0, **appointment.dict())
