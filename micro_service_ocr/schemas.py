from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class OCRUploadCreate(BaseModel):
    user_id: int
    file_url: str
    uploaded_at: Optional[datetime] = None

class OCRUploadRead(BaseModel):
    id: int
    user_id: int
    file_url: str
    parsed_data: str
    uploaded_at: datetime
