from pydantic import BaseModel
from datetime import datetime

class ChatMessageCreate(BaseModel):
    user_id: int
    message: str
    sent_at: datetime

class ChatMessageRead(BaseModel):
    id: int
    user_id: int
    message: str
    response: str
    sent_at: datetime
