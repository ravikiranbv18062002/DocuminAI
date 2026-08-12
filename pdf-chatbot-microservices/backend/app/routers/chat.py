from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db import get_db
from app.services.chat_service import answer_question

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatRequest(BaseModel):
    question: str
    document_id: int | None = None


@router.post("/ask")
def ask_question(request: ChatRequest, db: Session = Depends(get_db)):
    return answer_question(db, request.question)