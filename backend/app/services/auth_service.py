import sqlite3

from app import db
from app.core import security


class EmailTaken(Exception):
    pass


class InvalidCredentials(Exception):
    pass


def signup(email: str, password: str) -> dict:
    email = email.strip().lower()
    with db.connect() as conn:
        try:
            cur = conn.execute(
                "INSERT INTO users (email, password_hash) VALUES (?, ?)", (email, security.hash_password(password))
            )
        except sqlite3.IntegrityError as exc:
            raise EmailTaken from exc
        return {"id": cur.lastrowid, "email": email}


def signin(email: str, password: str) -> dict:
    email = email.strip().lower()
    with db.connect() as conn:
        row = conn.execute("SELECT id, email, password_hash FROM users WHERE email = ?", (email,)).fetchone()
    # Se verifica siempre (aun sin usuario) para no revelar por tiempo si el email existe.
    if not security.verify_password(password, row["password_hash"] if row else None):
        raise InvalidCredentials
    return {"id": row["id"], "email": row["email"]}


def get_user(user_id: int) -> dict | None:
    with db.connect() as conn:
        row = conn.execute("SELECT id, email FROM users WHERE id = ?", (user_id,)).fetchone()
    return dict(row) if row else None
