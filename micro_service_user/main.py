from fastapi import FastAPI
from routes import router
from models import Base
from database import engine

app = FastAPI(title="User Service")
app.include_router(router)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

"""
Add JWT authentication globally if needed
from some_auth import JWTBearer
app.add_middleware(JWTBearer)
"""

@app.get("/health")
def health():
    return {"status": "ok"}

