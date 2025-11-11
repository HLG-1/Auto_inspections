from sqlalchemy import Column, Integer, String, DateTime, MetaData
from sqlalchemy.ext.declarative import declarative_base

metadata = MetaData(schema="inspections")
Base = declarative_base(metadata=metadata)

class Inspection(Base):
    __tablename__ = "inspections"
    __table_args__ = {'schema': 'inspections'}
    id = Column(Integer, primary_key=True)
    appointment_id = Column(Integer)
    inspector_id = Column(Integer)
    result = Column(String)
    inspected_at = Column(DateTime)
