from fastapi import APIRouter
from schemas import InspectionCreate, InspectionRead

router = APIRouter()

@router.post("/", response_model=InspectionRead)
def create_inspection(inspection: InspectionCreate):
    # ...create inspection logic...
    return InspectionRead(id=1, **inspection.dict())
