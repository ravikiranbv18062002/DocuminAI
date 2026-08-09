import io
from sqlalchemy.orm import Session
from sentence_transformers import SentenceTransformer
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
from app.db import Document, Chunk

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=150,
)

def process_and_store_pdf(db: Session, filename: str, file_bytes: bytes) -> dict:

    """
    Takes raw PDF bytes, extracts text, chunks it, embeds each chunk,
    and stores everything in Postgres. Returns a summary dict.
    """
    reader = PdfReader(io.BytesIO(file_bytes))
    document = Document(filename=filename)
    db.add(document)
    db.commit()
    db.refresh(document)

    total_chunks_saved = 0

    for page_number,page in enumerate(reader.pages,start=1):
        page_text = page.extract_text()
        if not page_text or not page_text.strip():
            continue

        chunks = text_splitter.split_text(page_text)

        for chunk_text in chunks:
            embedding_vector = embedding_model.encode(chunk_text).tolist()
            chunk = Chunk(
                document_id=document.id,
                page_number=page_number,
                content=chunk_text,
                embedding=embedding_vector,
            )
            db.add(chunk)
            total_chunks_saved += 1

            db.commit()

    return {
        "document_id": document.id,
        "filename": document.filename,
        "pages_processed": len(reader.pages),
        "chunks_saved": total_chunks_saved,
    }
