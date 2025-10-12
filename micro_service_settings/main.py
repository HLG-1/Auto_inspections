from fastapi import FastAPI
from routes import router

app = FastAPI(title="Settings Service")
app.include_router(router, prefix="/settings")
