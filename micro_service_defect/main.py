from fastapi import FastAPI
from routes import router

app = FastAPI(title="Defect Service")
app.include_router(router, prefix="/defects")
