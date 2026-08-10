// All calls to your FastAPI backend live here, in one place.
// Why centralize this: if the backend URL, auth headers, or error handling
// ever needs to change, you change it once here instead of hunting through
// every component that happens to call fetch().

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function fetchDocuments() {
  const res = await fetch(`${API_BASE_URL}/documents`);
  if (!res.ok) {
    throw new Error(`Failed to fetch documents: ${res.status}`);
  }
  return res.json();
}

export async function uploadDocument(file) {
  // File uploads use FormData, not JSON — this matches the
  // multipart/form-data your FastAPI endpoint expects.
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/documents/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || `Upload failed: ${res.status}`);
  }
  return res.json();
}

export async function askQuestion(question, documentId) {
  const res = await fetch(`${API_BASE_URL}/chat/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      document_id: documentId ?? null,
    }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || `Chat request failed: ${res.status}`);
  }
  return res.json();
}
