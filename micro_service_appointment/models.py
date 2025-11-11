from sqlalchemy import Column, Integer, DateTime, String
from shared.database import Base

class Appointment(Base):
    __tablename__ = "appointments"
    __table_args__ = {'schema': 'appointments'}
    __mapper_args__ = {'eager_defaults': True}
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    vehicle_id = Column(Integer)
    scheduled_at = Column(DateTime)
    status = Column(Integer)
