from pydantic import BaseModel
from datetime import datetime

class OCRUploadCreate(BaseModel):
    user_id: int
    file_url: str
    uploaded_at: datetime

class OCRUploadRead(BaseModel):
    id: int
    user_id: int
    file_url: str
    parsed_data: str
    uploaded_at: datetime
