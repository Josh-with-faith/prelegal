"""Chat con IA para rellenar el Mutual NDA mediante Structured Outputs."""
from typing import Callable, Literal

from litellm import completion
from pydantic import BaseModel

MODEL = "openrouter/nvidia/nemotron-3-ultra-550b-a55b:free"
EXTRA_BODY = {"provider": {"order": ["cerebras"]}}


class Party(BaseModel):
    name: str = ""
    title: str = ""
    company: str = ""
    address: str = ""


class NdaValues(BaseModel):
    """Estado del documento; refleja frontend/lib/nda.ts (NdaValues)."""
    purpose: str = ""
    effectiveDate: str = ""  # yyyy-mm-dd
    mndaTermType: Literal["expires", "continues"] = "expires"
    mndaTermYears: int = 1
    confTermType: Literal["years", "perpetuity"] = "years"
    confTermYears: int = 1
    governingLaw: str = ""
    jurisdiction: str = ""
    modifications: str = ""
    party1: Party = Party()
    party2: Party = Party()


class PartyPatch(BaseModel):
    name: str | None = None
    title: str | None = None
    company: str | None = None
    address: str | None = None


class NdaPatch(BaseModel):
    """Solo los campos que el usuario acaba de aportar; el resto null."""
    purpose: str | None = None
    effectiveDate: str | None = None
    mndaTermType: Literal["expires", "continues"] | None = None
    mndaTermYears: int | None = None
    confTermType: Literal["years", "perpetuity"] | None = None
    confTermYears: int | None = None
    governingLaw: str | None = None
    jurisdiction: str | None = None
    modifications: str | None = None
    party1: PartyPatch | None = None
    party2: PartyPatch | None = None


class LlmTurn(BaseModel):
    reply: str
    updates: NdaPatch


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    values: NdaValues


class ChatResponse(BaseModel):
    reply: str
    values: NdaValues


SYSTEM_PROMPT = """You help a user draft a Common Paper Mutual Non-Disclosure Agreement (MNDA) through a friendly chat.
Fields of the cover page: purpose, effectiveDate (yyyy-mm-dd), MNDA term (expires after N years, or continues until terminated),
term of confidentiality (N years, or perpetuity), governingLaw (a US state), jurisdiction, optional modifications, and for each
of the two parties: name, title, company, notice address.
Rules: ask about a few missing fields at a time (not all at once), keep replies short, and in the user's language.
In `updates` put ONLY fields the user's latest message provided or changed (null for everything else); never invent values.
When everything is filled, tell the user the document is ready and they can download the PDF.
Current document values (JSON): {values}"""

LlmCall = Callable[[list[dict]], LlmTurn]


def call_llm(messages: list[dict]) -> LlmTurn:
    response = completion(
        model=MODEL, messages=messages, response_format=LlmTurn,
        reasoning_effort="low", extra_body=EXTRA_BODY,
    )
    return LlmTurn.model_validate_json(response.choices[0].message.content)


def apply_patch(values: NdaValues, patch: NdaPatch) -> NdaValues:
    """Combina el patch sobre los valores actuales ignorando los null."""
    data = values.model_dump()
    for key, val in patch.model_dump(exclude_none=True).items():
        if isinstance(val, dict):
            data[key].update(val)
        else:
            data[key] = val
    return NdaValues.model_validate(data)


def run_chat(req: ChatRequest, llm: LlmCall = call_llm) -> ChatResponse:
    system = SYSTEM_PROMPT.format(values=req.values.model_dump_json())
    messages = [{"role": "system", "content": system}, *(m.model_dump() for m in req.messages)]
    turn = llm(messages)
    return ChatResponse(reply=turn.reply, values=apply_patch(req.values, turn.updates))
