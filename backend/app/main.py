import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from app import chat, db
from app.documents import BY_SLUG, DOCUMENTS
from app.routes import auth, saved_documents
from app.routes.deps import current_user

load_dotenv()

DEFAULT_STATIC_DIR = Path(os.environ.get("STATIC_DIR", Path(__file__).parent.parent / "static"))


def create_app(static_dir: Path = DEFAULT_STATIC_DIR, llm: chat.LlmCall | None = None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        db.init_db()
        yield

    app = FastAPI(title="Prelegal", lifespan=lifespan)
    app.include_router(auth.router)
    app.include_router(saved_documents.router)

    @app.get("/api/health")
    def health() -> dict[str, str]:
        with db.connect() as conn:
            conn.execute("SELECT 1 FROM users LIMIT 1")
        return {"status": "ok"}

    @app.get("/api/documents")
    def list_documents() -> list[dict]:
        return [{"slug": d.slug, "name": d.name, "description": d.description} for d in DOCUMENTS]

    @app.get("/api/documents/{slug}")
    def get_document(slug: str) -> dict:
        doc = BY_SLUG.get(slug)
        if not doc:
            raise HTTPException(status_code=404, detail="Unknown document")
        return {
            "slug": doc.slug,
            "name": doc.name,
            "roles": [{"key": r.key, "label": r.label} for r in doc.roles],
            "fields": [{"key": f.key, "label": f.label, "help": f.help, "inline": f.inline} for f in doc.fields],
            "template": doc.read_template(),
        }

    @app.post("/api/chat")
    def chat_endpoint(req: chat.ChatRequest, _user: dict = Depends(current_user)) -> chat.ChatResponse:
        try:
            return chat.run_chat(req, llm or chat.call_llm)
        except Exception as exc:  # fallo del proveedor LLM o salida inválida
            raise HTTPException(status_code=502, detail="AI service unavailable") from exc

    # Debe ir al final: sirve el frontend exportado estáticamente.
    if static_dir.is_dir():
        app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
    return app


app = create_app()
