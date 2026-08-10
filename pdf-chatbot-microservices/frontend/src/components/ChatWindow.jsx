import { useState } from "react";
import { askQuestion } from "../api.js";

// selectedDocumentId is passed in from the parent (App.jsx), which owns
// that piece of state since DocumentList also needs it. This keeps a
// single source of truth instead of each component tracking its own copy.
export default function ChatWindow({ selectedDocumentId, selectedDocumentName }) {
  const [messages, setMessages] = useState([]); // { role: "user"|"assistant", text, sources? }
  const [input, setInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);

  async function handleSend() {
    const question = input.trim();
    if (!question || isAsking) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setIsAsking(true);

    try {
      const result = await askQuestion(question, selectedDocumentId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: result.answer, sources: result.sources },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${err.message}`, isError: true },
      ]);
    } finally {
      setIsAsking(false);
    }
  }

  function handleKeyDown(event) {
    // Enter sends, Shift+Enter makes a new line — standard chat-input convention
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="chat-window">
      <div className="chat-scope">
        Asking: <strong>{selectedDocumentName ?? "All documents"}</strong>
      </div>

      <div className="messages">
        {messages.length === 0 && (
          <p className="empty-hint">Ask a question about your uploaded PDF(s).</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role} ${msg.isError ? "error" : ""}`}>
            <p>{msg.text}</p>
            {msg.sources && msg.sources.length > 0 && (
              <p className="sources">
                Sources: {msg.sources.map((s) => `p.${s.page}`).join(", ")}
              </p>
            )}
          </div>
        ))}
        {isAsking && <div className="message assistant thinking">Thinking...</div>}
      </div>

      <div className="chat-input-row">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question..."
          rows={2}
        />
        <button onClick={handleSend} disabled={isAsking || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
