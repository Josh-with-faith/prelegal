import time

import jwt
from fastapi.testclient import TestClient

from app import db, main
from app.core import security

CREDS = {"email": "Ann@Example.com", "password": "correct horse"}


def test_password_hash_and_verify():
    h = security.hash_password("s3cret-pass")
    assert h != "s3cret-pass" and h.startswith("$2")
    assert security.verify_password("s3cret-pass", h)
    assert not security.verify_password("wrong", h)
    assert not security.verify_password("anything", None)  # usuario inexistente


def test_token_roundtrip_and_rejection():
    assert security.decode_access_token(security.create_access_token(7)) == 7
    assert security.decode_access_token("garbage") is None
    expired = jwt.encode({"sub": "7", "exp": int(time.time()) - 10}, security.SECRET, algorithm="HS256")
    assert security.decode_access_token(expired) is None
    forged = jwt.encode({"sub": "7"}, "other-secret", algorithm="HS256")
    assert security.decode_access_token(forged) is None


def test_signup_sets_httponly_cookie_and_logs_in(client):
    r = client.post("/api/auth/signup", json=CREDS)
    assert r.status_code == 201 and r.json()["email"] == "ann@example.com"
    cookie = r.headers["set-cookie"].lower()
    assert "access_token=" in cookie and "httponly" in cookie and "samesite=lax" in cookie
    assert "password" not in r.text
    assert client.get("/api/auth/me").json()["email"] == "ann@example.com"


def test_signup_validation_and_duplicates(client):
    assert client.post("/api/auth/signup", json={"email": "nope", "password": "longenough"}).status_code == 422
    assert client.post("/api/auth/signup", json={"email": "a@b.co", "password": "short"}).status_code == 422
    assert client.post("/api/auth/signup", json=CREDS).status_code == 201
    assert client.post("/api/auth/signup", json={**CREDS, "email": "ann@example.com"}).status_code == 409


def test_signin_ok_and_generic_failure(client):
    client.post("/api/auth/signup", json=CREDS)
    client.post("/api/auth/signout")
    assert client.get("/api/auth/me").status_code == 401
    bad_pw = client.post("/api/auth/signin", json={**CREDS, "password": "wrong-password"})
    no_user = client.post("/api/auth/signin", json={"email": "who@example.com", "password": "wrong-password"})
    assert bad_pw.status_code == no_user.status_code == 401
    assert bad_pw.json() == no_user.json()  # no revela si el email existe
    ok = client.post("/api/auth/signin", json=CREDS)
    assert ok.status_code == 200 and client.get("/api/auth/me").status_code == 200


def test_signout_clears_cookie(client):
    client.post("/api/auth/signup", json=CREDS)
    assert client.post("/api/auth/signout").status_code == 204
    assert client.get("/api/auth/me").status_code == 401


def test_me_requires_valid_token(client):
    assert client.get("/api/auth/me").status_code == 401
    client.cookies.set("access_token", "garbage")
    assert client.get("/api/auth/me").status_code == 401


def test_token_for_deleted_user_is_rejected(client):
    client.post("/api/auth/signup", json=CREDS)
    with db.connect() as conn:
        conn.execute("DELETE FROM users")
    assert client.get("/api/auth/me").status_code == 401
