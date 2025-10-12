from fastapi import APIRouter
from schemas import DefectCreate, DefectRead

router = APIRouter()

@router.post("/", response_model=DefectRead)
def create_defect(defect: DefectCreate):
    # ...create defect logic...
    return DefectRead(id=1, **defect.dict())
