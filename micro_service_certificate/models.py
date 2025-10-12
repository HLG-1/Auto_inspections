from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Certificate(Base):
    __tablename__ = "certificates"
    id = Column(Integer, primary_key=True)
    inspection_id = Column(Integer)
    pdf_url = Column(String)
    generated_at = Column(DateTime)
