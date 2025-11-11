from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.api import appointments

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclure les routes d'appointments
app.include_router(appointments.router, prefix="/api", tags=["appointments"])