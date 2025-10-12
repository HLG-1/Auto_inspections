from pydantic import BaseModel
from datetime import datetime

class AppointmentCreate(BaseModel):
    user_id: int
    vehicle_id: int
    scheduled_at: datetime

class AppointmentRead(BaseModel):
    id: int
    user_id: int
    vehicle_id: int
    scheduled_at: datetime
    status: int
