from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.chat import ChatMessage
from app.documents import BY_SLUG
from app.routes.deps import current_user
from app.services import document_service

router = APIRouter(prefix="/api/saved-documents", tags=["saved-documents"])


class SaveRequest(BaseModel):
    document_type: str
    title: str = Field(min_length=1, max_length=200)
    values: dict[str, str] = {}
    messages: list[ChatMessage] = []


def _validated(req: SaveRequest) -> tuple:
    if req.document_type not in BY_SLUG:
        raise HTTPException(status_code=422, detail="Unknown document type")
    allowed = {f.key for f in BY_SLUG[req.document_type].fields}
    values = {k: v for k, v in req.values.items() if k in allowed}
    return req.document_type, req.title.strip(), values, [m.model_dump() for m in req.messages]


@router.get("")
def list_saved(user: dict = Depends(current_user)) -> list[dict]:
    return document_service.list_documents(user["id"])


@router.post("", status_code=201)
def create_saved(req: SaveRequest, user: dict = Depends(current_user)) -> dict:
    return document_service.create_document(user["id"], *_validated(req))


@router.get("/{doc_id}")
def get_saved(doc_id: int, user: dict = Depends(current_user)) -> dict:
    doc = document_service.get_document(user["id"], doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.put("/{doc_id}")
def update_saved(doc_id: int, req: SaveRequest, user: dict = Depends(current_user)) -> dict:
    doc = document_service.update_document(user["id"], doc_id, *_validated(req))
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.delete("/{doc_id}", status_code=204)
def delete_saved(doc_id: int, user: dict = Depends(current_user)) -> None:
    if not document_service.delete_document(user["id"], doc_id):
        raise HTTPException(status_code=404, detail="Document not found")
