import { FiClock, FiFileText, FiTrash2 } from "react-icons/fi";

const formatCurrency = (value) => {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return "Unknown date";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

export default function ReportHistory({ reports, activeReportId, loading, onSelect, onDelete }) {
  return (
    <aside className="report-history">
      <div className="history-header">
        <div>
          <p className="section-kicker">Saved reports</p>
          <h2>Audit memory</h2>
        </div>
        <span>{reports.length}</span>
      </div>

      {loading && <div className="history-empty">Loading saved reports...</div>}

      {!loading && reports.length === 0 && (
        <div className="history-empty">Uploaded reports will stay here for review and chat.</div>
      )}

      <div className="history-list">
        {reports.map((report) => (
          <article
            className={`history-card ${activeReportId === report.id ? "is-active" : ""}`}
            key={report.id}
          >
            <button type="button" onClick={() => onSelect(report.id)}>
              <FiFileText aria-hidden="true" />
              <span>{report.file_name}</span>
            </button>
            <p>{report.summary_preview || "No preview available."}</p>
            <div className="history-meta">
              <span>
                <FiClock aria-hidden="true" />
                {formatDate(report.created_at)}
              </span>
              <strong>{formatCurrency(report.total_financial_exposure)}</strong>
            </div>
            <div className="history-stats">
              <span>Risk {report.risk_score_index ?? 0}</span>
              <span>{report.findings_count ?? 0} findings</span>
              <button type="button" onClick={() => onDelete(report.id)} aria-label={`Delete ${report.file_name}`}>
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}
