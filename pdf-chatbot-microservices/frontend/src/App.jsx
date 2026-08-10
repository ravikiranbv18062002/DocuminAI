import { useState, useEffect, useCallback } from "react";
import { fetchDocuments } from "./api.js";
import UploadPanel from "./components/UploadPanel.jsx";
import DocumentList from "./components/DocumentList.jsx";
import ChatWindow from "./components/ChatWindow.jsx";

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState(null); // null = all documents
  const [loadError, setLoadError] = useState(null);

  // useCallback here isn't strictly required at this size, but it's a
  // habit worth having: it keeps this function's identity stable across
  // re-renders, which matters once components get passed as props deeper.
  const loadDocuments = useCallback(async () => {
    try {
      const docs = await fetchDocuments();
      setDocuments(docs);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message);
    }
  }, []);

  // Runs once when the component first mounts — the empty dependency
  // array [] is what makes this "on load" instead of "on every render".
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const selectedDocument = documents.find((d) => d.id === selectedDocumentId);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h1>PDF Chatbot</h1>
        <UploadPanel onUploaded={loadDocuments} />
        {loadError && <p className="error-text">{loadError}</p>}
        <DocumentList
          documents={documents}
          selectedDocumentId={selectedDocumentId}
          onSelect={setSelectedDocumentId}
        />
      </aside>

      <main className="main-panel">
        <ChatWindow
          selectedDocumentId={selectedDocumentId}
          selectedDocumentName={selectedDocument?.filename}
        />
      </main>
    </div>
  );
}
