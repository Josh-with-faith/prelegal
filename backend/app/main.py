import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from app import db, nda_chat

load_dotenv()

DEFAULT_STATIC_DIR = Path(os.environ.get("STATIC_DIR", Path(__file__).parent.parent / "static"))


def create_app(static_dir: Path = DEFAULT_STATIC_DIR, llm: nda_chat.LlmCall | None = None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        db.init_db()
        yield

    app = FastAPI(title="Prelegal", lifespan=lifespan)

    @app.get("/api/health")
    def health() -> dict[str, str]:
        with db.connect() as conn:
            conn.execute("SELECT 1 FROM users LIMIT 1")
        return {"status": "ok"}

    @app.post("/api/chat/nda")
    def chat_nda(req: nda_chat.ChatRequest) -> nda_chat.ChatResponse:
        try:
            return nda_chat.run_chat(req, llm or nda_chat.call_llm)
        except Exception as exc:  # fallo del proveedor LLM o salida inválida
            raise HTTPException(status_code=502, detail="AI service unavailable") from exc

    # Debe ir al final: sirve el frontend exportado estáticamente.
    if static_dir.is_dir():
        app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
    return app


app = create_app()
