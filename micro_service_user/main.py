from fastapi import FastAPI
from routes import router
from models import Base
from database import engine
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(title="User Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # ajuste selon ton frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

