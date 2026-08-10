// documents: array from GET /documents
// selectedDocumentId: null means "search across all documents"
// onSelect: tells the parent which document the user picked
export default function DocumentList({ documents, selectedDocumentId, onSelect }) {
  return (
    <div className="document-list">
      <h2>Documents</h2>

      <button
        className={`document-item ${selectedDocumentId === null ? "active" : ""}`}
        onClick={() => onSelect(null)}
      >
        All documents
      </button>

      {documents.length === 0 && (
        <p className="empty-hint">No PDFs uploaded yet.</p>
      )}

      {documents.map((doc) => (
        <button
          key={doc.id}
          className={`document-item ${selectedDocumentId === doc.id ? "active" : ""}`}
          onClick={() => onSelect(doc.id)}
          title={doc.filename}
        >
          {doc.filename}
        </button>
      ))}
    </div>
  );
}
