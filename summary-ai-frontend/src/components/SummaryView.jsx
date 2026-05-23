import { useState } from "react";
import { FiDownload, FiFileText, FiTrendingUp } from "react-icons/fi";
import { exportExcel, exportPdf } from "../api/auditApi";
import "../styles/summary.scss";

const formatCurrency = (value) => {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const saveBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};

export default function SummaryView({ fileName, summary, exposure, score, findings = [] }) {
  const [downloadType, setDownloadType] = useState("");
  const [error, setError] = useState("");

  const exportPayload = {
    summary,
    exposure,
    risk_score: score,
    findings,
  };

  const handleDownload = async (type) => {
    setDownloadType(type);
    setError("");

    try {
      const res = type === "pdf" ? await exportPdf(exportPayload) : await exportExcel(exportPayload);
      saveBlob(res.data, type === "pdf" ? "Audit_Report.pdf" : "Audit_Report.xlsx");
    } catch {
      setError("Export failed. Confirm the backend is running and try again.");
    } finally {
      setDownloadType("");
    }
  };

  return (
    <section className="summary-panel card-glass fade-in-up">
      <div className="summary-header">
        <div>
          <p className="section-kicker">Generated output</p>
          <h2>Executive summary</h2>
          <span className="metric-pill">
            <FiFileText aria-hidden="true" />
            {fileName || "Audit report"}
          </span>
        </div>

        <div className="summary-metrics">
          <div className="summary-metric">
            <span>Risk score</span>
            <strong>{score ?? 0}</strong>
          </div>
          <div className="summary-metric">
            <span>Total exposure</span>
            <strong>{formatCurrency(exposure)}</strong>
          </div>
          <div className="summary-metric">
            <span>Findings</span>
            <strong>{findings.length}</strong>
          </div>
        </div>
      </div>

      <div className="summary-text" aria-label="Executive summary text">
        <pre>{summary}</pre>
      </div>

      {error && <div className="summary-error">{error}</div>}

      <div className="summary-actions">
        <button className="btn btn-primary" onClick={() => handleDownload("pdf")} disabled={!!downloadType}>
          <FiDownload aria-hidden="true" />
          {downloadType === "pdf" ? "Generating PDF..." : "Download PDF"}
        </button>
        <button
          className="btn btn-outline-primary"
          onClick={() => handleDownload("excel")}
          disabled={!!downloadType}
        >
          <FiTrendingUp aria-hidden="true" />
          {downloadType === "excel" ? "Generating Excel..." : "Download Excel"}
        </button>
      </div>
    </section>
  );
}
