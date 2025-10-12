from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class OCRUpload(Base):
    __tablename__ = "ocr_uploads"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    file_url = Column(String)
    parsed_data = Column(String)
    uploaded_at = Column(DateTime)
