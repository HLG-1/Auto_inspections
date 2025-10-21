from pydantic import BaseModel
from typing import Literal

class UserCreate(BaseModel):
    username: str
    password: str
    role: Literal["admin", "inspector", "client"]

class UserRead(BaseModel):
    id: int
    username: str
    role: Literal["admin", "inspector", "client"]

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"