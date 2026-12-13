import os
import re

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, field_validator

from app.core import security
from app.routes.deps import COOKIE_NAME, current_user
from app.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])

COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "false").lower() == "true"
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class Credentials(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        v = v.strip()
        if len(v) > 254 or not EMAIL_RE.match(v):
            raise ValueError("Invalid email")
        return v


class SignupRequest(Credentials):
    @field_validator("password")
    @classmethod
    def strong_enough(cls, v: str) -> str:
        if not 8 <= len(v) <= 72:  # bcrypt solo usa los primeros 72 bytes
            raise ValueError("Password must be 8-72 characters")
        return v


def _set_cookie(response: Response, user_id: int) -> None:
    response.set_cookie(
        COOKIE_NAME, security.create_access_token(user_id),
        httponly=True, samesite="lax", secure=COOKIE_SECURE,
        max_age=int(security.TOKEN_TTL.total_seconds()), path="/",
    )


@router.post("/signup", status_code=201)
def signup(req: SignupRequest, response: Response) -> dict:
    try:
        user = auth_service.signup(req.email, req.password)
    except auth_service.EmailTaken:
        raise HTTPException(status_code=409, detail="Email already registered")
    _set_cookie(response, user["id"])
    return user


@router.post("/signin")
def signin(req: Credentials, response: Response) -> dict:
    try:
        user = auth_service.signin(req.email, req.password)
    except auth_service.InvalidCredentials:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    _set_cookie(response, user["id"])
    return user


@router.post("/signout", status_code=204)
def signout(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path="/")


@router.get("/me")
def me(user: dict = Depends(current_user)) -> dict:
    return user
