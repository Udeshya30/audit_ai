import { useEffect, useState } from "react";
import { FiMessageCircle, FiSend } from "react-icons/fi";
import { chatWithReport } from "../api/auditApi";

export default function ReportChat({ reportId, initialMessages = [] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMessages(initialMessages);
    setError("");
    setQuestion("");
  }, [reportId, initialMessages]);

  const askQuestion = async (event) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || !reportId) return;

    setLoading(true);
    setError("");
    setQuestion("");

    const optimisticMessage = {
      id: `local-${Date.now()}`,
      role: "user",
      message: trimmed,
    };
    setMessages((current) => [...current, optimisticMessage]);

    try {
      const res = await chatWithReport(reportId, trimmed);
      setMessages((current) => [
        ...current.filter((item) => item.id !== optimisticMessage.id),
        ...res.data.messages,
      ]);
    } catch (chatError) {
      setError(chatError?.response?.data?.detail || "Chat is unavailable for this report.");
      setMessages((current) => current.filter((item) => item.id !== optimisticMessage.id));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="report-chat card-glass fade-in-up">
      <div className="chat-header">
        <div>
          <p className="section-kicker">Report chatbot</p>
          <h2>Ask this audit</h2>
        </div>
        <FiMessageCircle aria-hidden="true" />
      </div>

      <div className="chat-thread" aria-live="polite">
        {messages.length === 0 && (
          <div className="chat-empty">
            Ask about high-risk issues, financial exposure, root causes, or recommendations in this report.
          </div>
        )}

        {messages.map((item) => (
          <div className={`chat-bubble ${item.role === "user" ? "is-user" : "is-assistant"}`} key={item.id}>
            {item.message}
          </div>
        ))}
      </div>

      {error && <div className="summary-error">{error}</div>}

      <form className="chat-form" onSubmit={askQuestion}>
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask a question about this report"
          disabled={loading}
        />
        <button className="btn btn-primary" disabled={loading || !question.trim()}>
          <FiSend aria-hidden="true" />
          {loading ? "Asking..." : "Ask"}
        </button>
      </form>
    </section>
  );
}
