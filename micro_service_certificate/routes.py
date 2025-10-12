from fastapi import APIRouter
from schemas import CertificateCreate, CertificateRead

router = APIRouter()

@router.post("/", response_model=CertificateRead)
def create_certificate(certificate: CertificateCreate):
    # ...create certificate logic...
    return CertificateRead(id=1, **certificate.dict())
