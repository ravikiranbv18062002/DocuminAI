from app.db import engine, SessionLocal, Document

with engine.connect() as conn:
    print("Connected to Postgres successfully!")

db = SessionLocal()
count = db.query(Document).count()
print(f"Current number of documents in DB: {count}")
db.close()