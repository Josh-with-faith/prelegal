import pytest
from fastapi.testclient import TestClient

from app import chat, db, main
from app.chat import ChatRequest, FieldUpdate, LlmTurn, run_chat


def turn(reply="ok", document=None, **updates):
    return LlmTurn(reply=reply, document=document, updates=[FieldUpdate(key=k, value=v) for k, v in updates.items()])


def req(document=None, values=None, text="hi"):
    return ChatRequest(messages=[{"role": "user", "content": text}], document=document, values=values or {})


def test_selects_document_and_fills_fields():
    res = run_chat(req(), lambda m: turn(document="pilot-agreement", pilot_period="60 days", provider_company="Acme"))
    assert res.document == "pilot-agreement"
    assert res.values == {"pilot_period": "60 days", "provider_company": "Acme"}


def test_unsupported_request_keeps_no_document():
    res = run_chat(req(text="I need a will"), lambda m: turn("We can't do wills; try the Partnership Agreement.", document=None))
    assert res.document is None and res.values == {}


def test_merges_into_current_values_and_ignores_unknown_keys():
    res = run_chat(req("pilot-agreement", {"pilot_period": "60 days"}),
                   lambda m: turn(document="pilot-agreement", governing_law="Delaware law", bogus="x"))
    assert res.values == {"pilot_period": "60 days", "governing_law": "Delaware law"}


def test_model_returning_null_document_keeps_current():
    res = run_chat(req("pilot-agreement", {"pilot_period": "60 days"}), lambda m: turn(document=None))
    assert res.document == "pilot-agreement" and res.values == {"pilot_period": "60 days"}


def test_switching_documents_resets_values():
    res = run_chat(req("pilot-agreement", {"pilot_period": "60 days"}),
                   lambda m: turn(document="ai-addendum", training_data="None"))
    assert res.document == "ai-addendum" and res.values == {"training_data": "None"}


def test_invalid_document_from_model_is_ignored():
    res = run_chat(req(), lambda m: turn(document="made-up"))
    assert res.document is None


def test_prompt_includes_catalog_history_and_fields():
    seen = {}

    def fake(messages):
        seen["m"] = messages
        return turn()

    run_chat(req("pilot-agreement", {"pilot_period": "60 days"}, "hello"), fake)
    system = seen["m"][0]["content"]
    assert "ai-addendum" in system and "pilot_period" in system and "60 days" in system
    assert seen["m"][-1] == {"role": "user", "content": "hello"}


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "t.db")
    with TestClient(main.create_app(tmp_path / "none", llm=lambda m: turn(document="ai-addendum", training_data="None"))) as c:
        yield c


@pytest.fixture
def authed(client):
    assert client.post("/api/auth/signup", json={"email": "a@example.com", "password": "password123"}).status_code == 201
    return client


def test_chat_requires_authentication(client):
    assert client.post("/api/chat", json={"messages": [{"role": "user", "content": "hi"}]}).status_code == 401


def test_chat_endpoint(authed):
    r = authed.post("/api/chat", json={"messages": [{"role": "user", "content": "AI addendum"}]})
    assert r.status_code == 200
    assert r.json() == {"reply": "ok", "document": "ai-addendum", "values": {"training_data": "None"}}


def test_chat_endpoint_llm_failure_is_502(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "t.db")

    def boom(_):
        raise RuntimeError("x")

    with TestClient(main.create_app(tmp_path / "none", llm=boom)) as c:
        c.post("/api/auth/signup", json={"email": "a@example.com", "password": "password123"})
        assert c.post("/api/chat", json={"messages": []}).status_code == 502


def test_chat_endpoint_rejects_bad_input(authed):
    assert authed.post("/api/chat", json={"messages": [{"role": "x", "content": "y"}]}).status_code == 422


def test_documents_endpoints(client):
    docs = client.get("/api/documents").json()
    assert len(docs) == 11
    d = client.get("/api/documents/pilot-agreement").json()
    assert {r["key"] for r in d["roles"]} == {"provider", "customer"}
    assert any(f["key"] == "provider_company" for f in d["fields"])
    assert d["template"].startswith("# Pilot Agreement")
    assert client.get("/api/documents/nope").status_code == 404
