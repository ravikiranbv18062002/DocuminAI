from fastapi import FastAPI
from app.db import engine, Base
from app.routers import documents,chat
# from app.routers import chat

app = FastAPI(title="PDF Chatbot API")

Base.metadata.create_all(bind=engine)

app.include_router(documents.router)
app.include_router(chat.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app",host="0.0.0.0",port=8000)