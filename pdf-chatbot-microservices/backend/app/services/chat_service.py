import os
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from groq import Groq

from app.db import Chunk
from app.services.document_service import embedding_model

load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def retrieve_relevant_chunks(db: Session, question: str, document_id: int | None = None, top_k: int = 4):
    question_embedding = embedding_model.encode(question).tolist()

    query = db.query(Chunk)
    if document_id is not None:
        query = query.filter(Chunk.document_id == document_id)

    results = (
        query.order_by(Chunk.embedding.cosine_distance(question_embedding))
        .limit(top_k)
        .all()
    )
    return results

def build_prompt(question: str, chunks: list[Chunk]) -> str:
    context = "\n\n".join(
        f"[Page {c.page_number}]: {c.content}" for c in chunks
    )
    return f"""Answer the question using ONLY the context below. If the answer isn't in the context, say you don't know.

Context:
{context}

Question: {question}

Answer:"""

def answer_question(db: Session, question: str) -> dict:
    chunks = retrieve_relevant_chunks(db, question)

    if not chunks:
        return {"answer": "No documents have been uploaded yet.", "sources": []}

    prompt = build_prompt(question, chunks)

    response = groq_client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
    )

    answer_text = response.choices[0].message.content

    sources = [{"page": c.page_number, "document_id": c.document_id} for c in chunks]

    return {"answer": answer_text, "sources": sources}