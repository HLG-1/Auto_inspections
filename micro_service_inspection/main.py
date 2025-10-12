from fastapi import FastAPI
from routes import router

app = FastAPI(title="Inspection Service")
app.include_router(router, prefix="/inspections")
