import pytest
from fastapi.testclient import TestClient

from app import db, main
from app.nda_chat import ChatRequest, LlmTurn, NdaPatch, NdaValues, PartyPatch, apply_patch, run_chat


def test_apply_patch_merges_only_provided_fields():
    base = NdaValues(purpose="old", governingLaw="Delaware")
    base.party1.name = "Ann"
    patch = NdaPatch(purpose="new", party1=PartyPatch(company="Acme"))
    out = apply_patch(base, patch)
    assert out.purpose == "new"
    assert out.governingLaw == "Delaware"
    assert out.party1.name == "Ann" and out.party1.company == "Acme"
    assert base.purpose == "old"


def test_run_chat_passes_history_and_values_to_llm():
    seen = {}

    def fake(messages):
        seen["messages"] = messages
        return LlmTurn(reply="Which state?", updates=NdaPatch(purpose="Explore a deal"))

    req = ChatRequest(messages=[{"role": "user", "content": "hi"}], values=NdaValues())
    res = run_chat(req, fake)
    assert res.reply == "Which state?"
    assert res.values.purpose == "Explore a deal"
    assert seen["messages"][0]["role"] == "system"
    assert seen["messages"][-1] == {"role": "user", "content": "hi"}


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "t.db")

    def fake(_):
        return LlmTurn(reply="ok", updates=NdaPatch(governingLaw="Texas"))

    with TestClient(main.create_app(tmp_path / "none", llm=fake)) as c:
        yield c


def test_chat_endpoint(client):
    r = client.post("/api/chat/nda", json={"messages": [{"role": "user", "content": "Texas"}], "values": NdaValues().model_dump()})
    assert r.status_code == 200
    assert r.json()["values"]["governingLaw"] == "Texas"


def test_chat_endpoint_llm_failure_is_502(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "t.db")

    def boom(_):
        raise RuntimeError("x")

    with TestClient(main.create_app(tmp_path / "none", llm=boom)) as c:
        r = c.post("/api/chat/nda", json={"messages": [], "values": NdaValues().model_dump()})
    assert r.status_code == 502


def test_chat_endpoint_rejects_bad_input(client):
    assert client.post("/api/chat/nda", json={"messages": [{"role": "x", "content": "y"}], "values": {}}).status_code == 422
