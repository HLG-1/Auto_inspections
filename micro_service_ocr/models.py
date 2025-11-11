from sqlalchemy import Column, Integer, String, DateTime
from shared.database import Base

class OCRUpload(Base):
    __tablename__ = "ocr_uploads"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    file_url = Column(String)
    parsed_data = Column(String)  # Stocke les données extraites en JSON string
    uploaded_at = Column(DateTime)
