from fastapi import APIRouter
from schemas import PaymentCreate, PaymentRead

router = APIRouter()

@router.post("/", response_model=PaymentRead)
def create_payment(payment: PaymentCreate):
    # ...create payment logic...
    return PaymentRead(id=1, **payment.dict())
