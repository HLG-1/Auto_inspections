from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class PaymentCreate(BaseModel):
    user_id: int
    appointment_id: Optional[int] = None  # Lien vers le rendez-vous
    amount: float
    stripe_id: Optional[str] = None  # ID de transaction Stripe
    paid_at: Optional[datetime] = None  # Date de paiement
    status: Optional[str] = "completed"  # pending, completed, failed, refunded
    payment_method: Optional[str] = "card"  # card, paypal, bank

class PaymentRead(BaseModel):
    id: int
    user_id: int
    appointment_id: Optional[int] = None
    amount: float
    stripe_id: Optional[str] = None
    paid_at: Optional[datetime] = None
    status: Optional[str] = None
    payment_method: Optional[str] = None
