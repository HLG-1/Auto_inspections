from fastapi import FastAPI
from routes import router

app = FastAPI(title="Vehicle Service")
app.include_router(router, prefix="/vehicles")
