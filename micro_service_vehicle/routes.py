from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from schemas import VehicleCreate, VehicleRead
from models import Vehicle
from database import get_db

router = APIRouter()


@router.get("/", response_model=List[VehicleRead])
def list_vehicles(user_id: Optional[int] = Query(None), db: Session = Depends(get_db)):
    q = db.query(Vehicle)
    if user_id is not None:
        q = q.filter(Vehicle.user_id == user_id)
    rows = q.order_by(Vehicle.id.desc()).all()
    return [VehicleRead(id=v.id, user_id=v.user_id, plate_number=v.plate_number, make=v.make, model=v.model, year=v.year) for v in rows]


@router.post("/", response_model=VehicleRead)
def create_vehicle(vehicle: VehicleCreate, db: Session = Depends(get_db)):
    # Optional uniqueness check on plate number
    existing = db.query(Vehicle).filter(Vehicle.plate_number == vehicle.plate_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Plate number already exists")

    v = Vehicle(
        user_id=vehicle.user_id,
        plate_number=vehicle.plate_number,
        make=vehicle.make,
        model=vehicle.model,
        year=vehicle.year,
    )
    db.add(v)
    db.commit()
    db.refresh(v)
    return VehicleRead(id=v.id, user_id=v.user_id, plate_number=v.plate_number, make=v.make, model=v.model, year=v.year)
