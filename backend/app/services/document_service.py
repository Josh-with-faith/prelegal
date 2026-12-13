"""CRUD de documentos guardados; todas las consultas se limitan al usuario dueño."""
import json

from app import db

SUMMARY = "id, document_type, title, created_at, updated_at"


def _full(row) -> dict:
    d = {k: row[k] for k in ("id", "document_type", "title", "created_at", "updated_at")}
    d["values"] = json.loads(row["values_json"])
    d["messages"] = json.loads(row["messages_json"])
    return d


def list_documents(user_id: int) -> list[dict]:
    with db.connect() as conn:
        rows = conn.execute(
            f"SELECT {SUMMARY} FROM documents WHERE user_id = ? ORDER BY updated_at DESC, id DESC", (user_id,)
        ).fetchall()
    return [dict(r) for r in rows]


def get_document(user_id: int, doc_id: int) -> dict | None:
    with db.connect() as conn:
        row = conn.execute("SELECT * FROM documents WHERE id = ? AND user_id = ?", (doc_id, user_id)).fetchone()
    return _full(row) if row else None


def create_document(user_id: int, document_type: str, title: str, values: dict, messages: list) -> dict:
    with db.connect() as conn:
        cur = conn.execute(
            "INSERT INTO documents (user_id, document_type, title, values_json, messages_json) VALUES (?, ?, ?, ?, ?)",
            (user_id, document_type, title, json.dumps(values), json.dumps(messages)),
        )
        row = conn.execute("SELECT * FROM documents WHERE id = ?", (cur.lastrowid,)).fetchone()
    return _full(row)


def update_document(user_id: int, doc_id: int, document_type: str, title: str, values: dict, messages: list) -> dict | None:
    with db.connect() as conn:
        cur = conn.execute(
            "UPDATE documents SET document_type = ?, title = ?, values_json = ?, messages_json = ?, "
            "updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?",
            (document_type, title, json.dumps(values), json.dumps(messages), doc_id, user_id),
        )
        if cur.rowcount == 0:
            return None
        row = conn.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()
    return _full(row)


def delete_document(user_id: int, doc_id: int) -> bool:
    with db.connect() as conn:
        return conn.execute("DELETE FROM documents WHERE id = ? AND user_id = ?", (doc_id, user_id)).rowcount > 0
