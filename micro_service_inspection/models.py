from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(Integer, primary_key=True)
    appointment_id = Column(Integer)
    inspector_id = Column(Integer)
    result = Column(String)
    inspected_at = Column(DateTime)
