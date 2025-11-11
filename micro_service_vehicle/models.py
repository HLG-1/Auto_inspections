from sqlalchemy import Column, Integer, String
from shared.database import Base

class Vehicle(Base):
    __tablename__ = "vehicles"
    __table_args__ = {'schema': 'vehicles'}
    __mapper_args__ = {'eager_defaults': True}
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    plate_number = Column(String, unique=True)
    make = Column(String)
    model = Column(String)
    year = Column(Integer)