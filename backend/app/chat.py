"""Chat con IA que elige el documento y rellena sus campos mediante Structured Outputs."""
from datetime import date
from typing import Callable, Literal

from litellm import completion
from pydantic import BaseModel

from app.documents import BY_SLUG, DOCUMENTS

MODEL = "openrouter/nvidia/nemotron-3-ultra-550b-a55b:free"
EXTRA_BODY = {"provider": {"order": ["cerebras"]}}


class FieldUpdate(BaseModel):
    key: str
    value: str


class LlmTurn(BaseModel):
    reply: str
    document: str | None  # slug del documento que se redacta; null si aún no hay uno elegido
    updates: list[FieldUpdate]  # solo campos aportados/cambiados en el último mensaje


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    document: str | None = None
    values: dict[str, str] = {}


class ChatResponse(BaseModel):
    reply: str
    document: str | None
    values: dict[str, str]


SYSTEM_PROMPT = """You are a friendly assistant that guides a user through drafting a legal agreement from a fixed set of templates.
Today's date is {today}.

Supported documents (slug: name - description):
{catalog}

Process:
1. Find out what the user needs. If they ask for a document that is NOT supported, say clearly that we can't generate it,
   briefly explain, and offer the closest supported document. Only select a document once the user agrees.
2. Once a document is chosen, set `document` to its slug and guide the user through its fields, a few at a time,
   starting with the parties and the most important terms. Suggest sensible defaults when the user is unsure.
3. In `updates` put ONLY fields the user's latest message provided or changed, using the exact field keys. Never invent
   values the user did not give or accept. Write values as short phrases, in English even if the user writes another language.
4. Keep replies short and in plain text (no markdown, no asterisks), and answer in the user's language. When all fields are filled, say the document is ready to download as PDF.

Current document: {current}
{fields}"""

LlmCall = Callable[[list[dict]], LlmTurn]


def call_llm(messages: list[dict]) -> LlmTurn:
    response = completion(
        model=MODEL, messages=messages, response_format=LlmTurn,
        reasoning_effort="low", extra_body=EXTRA_BODY,
    )
    return LlmTurn.model_validate_json(response.choices[0].message.content)


def build_system_prompt(document: str | None, values: dict[str, str]) -> str:
    catalog = "\n".join(f"- {d.slug}: {d.name} - {d.description}" for d in DOCUMENTS)
    doc = BY_SLUG.get(document or "")
    if doc:
        fields = "Fields (key | label | what to put | current value):\n" + "\n".join(
            f"- {f.key} | {f.label} | {f.help} | {values.get(f.key, '') or '(empty)'}" for f in doc.fields
        )
        current = f"{doc.slug} ({doc.name})"
    else:
        fields, current = "", "none yet"
    return SYSTEM_PROMPT.format(today=date.today().strftime("%B %d, %Y"), catalog=catalog, current=current, fields=fields)


def run_chat(req: ChatRequest, llm: LlmCall = call_llm) -> ChatResponse:
    current = req.document if req.document in BY_SLUG else None
    values = req.values if current else {}
    messages = [
        {"role": "system", "content": build_system_prompt(current, values)},
        *(m.model_dump() for m in req.messages),
    ]
    turn = llm(messages)

    chosen = turn.document if turn.document in BY_SLUG else current
    values = dict(values) if chosen == current else {}  # al cambiar de documento se empieza de cero
    if chosen:
        allowed = {f.key for f in BY_SLUG[chosen].fields}
        values.update({u.key: u.value for u in turn.updates if u.key in allowed})
    return ChatResponse(reply=turn.reply, document=chosen, values=values)
