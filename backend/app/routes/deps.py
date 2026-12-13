from fastapi import Cookie, HTTPException

from app.core import security
from app.services import auth_service

COOKIE_NAME = "access_token"


def current_user(access_token: str | None = Cookie(default=None)) -> dict:
    user_id = security.decode_access_token(access_token) if access_token else None
    user = auth_service.get_user(user_id) if user_id else None
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user
