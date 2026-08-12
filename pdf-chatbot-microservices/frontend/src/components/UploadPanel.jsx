import { useState, useRef } from "react";
import { uploadDocument } from "../api.js";

// onUploaded: callback the parent gives us to run after a successful upload,
// so the parent can refresh its document list. This is the standard React
// pattern for a child telling a parent "something happened" — the child
// never directly touches the parent's state.
export default function UploadPanel({ onUploaded }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  async function handleFileSelected(event) {
    const file = event.target.files[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const result = await uploadDocument(file);
      onUploaded(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
      // Reset the input so selecting the same file again still fires onChange
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="upload-panel">
      <label className="upload-button">
        {isUploading ? "Uploading..." : "Upload PDF"}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileSelected}
          disabled={isUploading}
          hidden
        />
      </label>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
