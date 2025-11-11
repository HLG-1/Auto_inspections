from fastapi import FastAPI
from routes import router
from fastapi.middleware.cors import CORSMiddleware
from models import Base
from database import engine

app = FastAPI(title="Vehicle Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

app.include_router(router, prefix="/vehicles")
