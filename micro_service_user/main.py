from fastapi import FastAPI
from routes import router

app = FastAPI(title="User Service")
app.include_router(router, prefix="/users")
app.include_router(router, prefix="/users")

# Add JWT authentication globally if needed
# app.add_middleware(JWTBearer)

@app.get("/health")
def health():
    return {"status": "ok"}
