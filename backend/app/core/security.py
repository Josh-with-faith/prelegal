"""Hash de contraseñas (bcrypt) y tokens JWT."""
import os
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

# Sin JWT_SECRET se genera uno por proceso: coherente con una base de datos que se recrea al arrancar.
SECRET = os.environ.get("JWT_SECRET") or secrets.token_urlsafe(32)
ALGORITHM = "HS256"
TOKEN_TTL = timedelta(days=7)

# Hash de relleno para igualar el tiempo de respuesta cuando el usuario no existe.
_DUMMY_HASH = bcrypt.hashpw(b"dummy-password", bcrypt.gensalt())


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str | None) -> bool:
    """Comparación en tiempo constante; con `password_hash=None` verifica contra un hash falso y devuelve False."""
    target = password_hash.encode() if password_hash else _DUMMY_HASH
    ok = bcrypt.checkpw(password.encode(), target)
    return ok and password_hash is not None


def create_access_token(user_id: int) -> str:
    exp = datetime.now(timezone.utc) + TOKEN_TTL
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET, algorithm=ALGORITHM)


def decode_access_token(token: str) -> int | None:
    """Devuelve el id de usuario, o None si el token es inválido o expiró."""
    try:
        return int(jwt.decode(token, SECRET, algorithms=[ALGORITHM])["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None
