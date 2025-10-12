from fastapi import APIRouter
from schemas import OCRUploadCreate, OCRUploadRead

router = APIRouter()

@router.post("/", response_model=OCRUploadRead)
def upload_ocr(data: OCRUploadCreate):
    # ...EasyOCR/OpenCV logic...
    return OCRUploadRead(id=1, parsed_data="parsed info", **data.dict())
