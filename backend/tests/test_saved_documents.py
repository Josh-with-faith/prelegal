from fastapi.testclient import TestClient

from app import main

BODY = {
    "document_type": "pilot-agreement",
    "title": "Pilot with Acme",
    "values": {"pilot_period": "60 days", "bogus": "x"},
    "messages": [{"role": "user", "content": "hi"}, {"role": "assistant", "content": "hello"}],
}


def signup(c, email="a@example.com"):
    assert c.post("/api/auth/signup", json={"email": email, "password": "password123"}).status_code == 201


def test_endpoints_require_auth(client):
    assert client.get("/api/saved-documents").status_code == 401
    assert client.post("/api/saved-documents", json=BODY).status_code == 401
    assert client.get("/api/saved-documents/1").status_code == 401
    assert client.put("/api/saved-documents/1", json=BODY).status_code == 401
    assert client.delete("/api/saved-documents/1").status_code == 401


def test_crud_flow(client):
    signup(client)
    created = client.post("/api/saved-documents", json=BODY)
    assert created.status_code == 201
    doc = created.json()
    assert doc["values"] == {"pilot_period": "60 days"}  # claves desconocidas descartadas
    assert doc["messages"][1]["content"] == "hello"

    listed = client.get("/api/saved-documents").json()
    assert [d["id"] for d in listed] == [doc["id"]] and "values" not in listed[0]

    got = client.get(f"/api/saved-documents/{doc['id']}").json()
    assert got["title"] == "Pilot with Acme"

    upd = client.put(f"/api/saved-documents/{doc['id']}", json={**BODY, "title": "Renamed", "values": {"pilot_period": "90 days"}})
    assert upd.status_code == 200 and upd.json()["values"] == {"pilot_period": "90 days"} and upd.json()["title"] == "Renamed"

    assert client.delete(f"/api/saved-documents/{doc['id']}").status_code == 204
    assert client.get(f"/api/saved-documents/{doc['id']}").status_code == 404
    assert client.delete(f"/api/saved-documents/{doc['id']}").status_code == 404


def test_validation(client):
    signup(client)
    assert client.post("/api/saved-documents", json={**BODY, "document_type": "will"}).status_code == 422
    assert client.post("/api/saved-documents", json={**BODY, "title": ""}).status_code == 422
    assert client.put("/api/saved-documents/999", json=BODY).status_code == 404


def test_users_cannot_access_each_others_documents(client, tmp_path):
    signup(client, "a@example.com")
    doc_id = client.post("/api/saved-documents", json=BODY).json()["id"]

    other = TestClient(main.create_app(tmp_path / "none"))  # comparte la misma base (DB_PATH)
    other.cookies.clear()
    other.post("/api/auth/signup", json={"email": "b@example.com", "password": "password123"})
    assert other.get("/api/saved-documents").json() == []
    assert other.get(f"/api/saved-documents/{doc_id}").status_code == 404
    assert other.put(f"/api/saved-documents/{doc_id}", json=BODY).status_code == 404
    assert other.delete(f"/api/saved-documents/{doc_id}").status_code == 404
    assert client.get(f"/api/saved-documents/{doc_id}").status_code == 200
