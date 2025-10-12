from pydantic import BaseModel

class DefectCreate(BaseModel):
    inspection_id: int
    type: str
    description: str

class DefectRead(BaseModel):
    id: int
    inspection_id: int
    type: str
    description: str
