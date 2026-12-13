import sqlite3

import pytest
from fastapi.testclient import TestClient

from app import db, main


@pytest.fixture
def client(tmp_path, monkeypatch):
    static = tmp_path / "static"
    static.mkdir()
    (static / "index.html").write_text("<html>home</html>")
    (static / "login").mkdir()
    (static / "login" / "index.html").write_text("<html>login page</html>")
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "test.db")
    with TestClient(main.create_app(static)) as c:
        yield c


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_serves_login_page_with_trailing_slash_export(client):
    assert "login page" in client.get("/login/").text
    r = client.get("/login", follow_redirects=False)  # sin barra final redirige a /login/
    assert r.status_code == 307 and r.headers["location"].endswith("/login/")


def test_serves_frontend(client):
    r = client.get("/")
    assert r.status_code == 200
    assert "home" in r.text


def test_init_db_recreates_from_scratch(tmp_path):
    path = tmp_path / "x.db"
    db.init_db(path)
    with sqlite3.connect(path) as c:
        c.execute("INSERT INTO users (email, password_hash) VALUES ('a@b.c', 'h')")
    db.init_db(path)
    with sqlite3.connect(path) as c:
        assert c.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0
