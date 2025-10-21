from sqlalchemy import Column, Integer, String  # remove ForeignKey import
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Vehicle(Base):
    __tablename__ = "vehicles"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)  # was ForeignKey("users.id")
    plate_number = Column(String, unique=True)
    make = Column(String)
    model = Column(String)
    year = Column(Integer)