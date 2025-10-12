from fastapi import FastAPI
from routes import router

app = FastAPI(title="Certificate Service")
app.include_router(router, prefix="/certificates")

@app.get("/health")
def health():
    return {"status": "ok"}
