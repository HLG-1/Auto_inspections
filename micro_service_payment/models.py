from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Payment(Base):
    __tablename__ = "payments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    appointment_id = Column(Integer, nullable=True)  # Lien vers le rendez-vous
    amount = Column(Float)
    status = Column(String, nullable=True)  # pending, completed, failed, refunded
    stripe_id = Column(String, nullable=True)  # ID de transaction Stripe
    paid_at = Column(DateTime, nullable=True)  # Date de paiement
    payment_method = Column(String, nullable=True)  # card, paypal, bank
