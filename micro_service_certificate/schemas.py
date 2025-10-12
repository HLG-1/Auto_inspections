from pydantic import BaseModel
from datetime import datetime

class CertificateCreate(BaseModel):
    inspection_id: int
    pdf_url: str
    generated_at: datetime

class CertificateRead(BaseModel):
    id: int
    inspection_id: int
    pdf_url: str
    generated_at: datetime
