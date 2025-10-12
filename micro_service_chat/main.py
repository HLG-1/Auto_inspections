from fastapi import FastAPI
from routes import router

app = FastAPI(title="Chat Service")
app.include_router(router, prefix="/chat")
