from pydantic import BaseModel
from datetime import datetime

class PaymentCreate(BaseModel):
    user_id: int
    amount: float
    stripe_id: str
    paid_at: datetime

class PaymentRead(BaseModel):
    id: int
    user_id: int
    amount: float
    stripe_id: str
    paid_at: datetime
