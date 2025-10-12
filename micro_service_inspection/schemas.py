from pydantic import BaseModel
from datetime import datetime

class InspectionCreate(BaseModel):
    appointment_id: int
    inspector_id: int
    result: str
    inspected_at: datetime

class InspectionRead(BaseModel):
    id: int
    appointment_id: int
    inspector_id: int
    result: str
    inspected_at: datetime
