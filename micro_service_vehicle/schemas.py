from pydantic import BaseModel

class VehicleCreate(BaseModel):
    user_id: int
    plate_number: str
    make: str
    model: str
    year: int

class VehicleRead(BaseModel):
    id: int
    user_id: int
    plate_number: str
    make: str
    model: str
    year: int
