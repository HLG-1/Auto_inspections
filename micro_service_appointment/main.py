from fastapi import FastAPI
from routes import router

app = FastAPI(title="Appointment Service")
app.include_router(router, prefix="/appointments")
