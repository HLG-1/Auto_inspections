from sqlalchemy import Column, Integer, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Appointment(Base):
    __tablename__ = "appointments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    vehicle_id = Column(Integer)
    scheduled_at = Column(DateTime)
    status = Column(Integer)
