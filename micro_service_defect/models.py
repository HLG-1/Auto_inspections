from sqlalchemy import Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Defect(Base):
    __tablename__ = "defects"
    id = Column(Integer, primary_key=True)
    inspection_id = Column(Integer)
    type = Column(String)
    description = Column(String)
