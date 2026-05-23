import { useEffect, useState } from "react";
import { deleteReport, fetchReport, fetchReports } from "../api/auditApi";
import ReportChat from "../components/ReportChat";
import ReportHistory from "../components/ReportHistory";
import RiskDashboard from "../components/RiskDashboard";
import SummaryView from "../components/SummaryView";
import TableFindings from "../components/TableFindings";
import UploadPanel from "../components/UploadPanel";
import Layout from "../layout/Layout";
import "../styles/dashboard.scss";

export default function Dashboard({ user, onLogout }) {
  const [result, setResult] = useState(null);
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  const loadReports = async () => {
    setLoadingReports(true);
    try {
      const res = await fetchReports();
      setReports(res.data.reports || []);
    } catch {
      setError("Saved reports could not be loaded.");
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSummary = async (report) => {
    setResult(report);
    await loadReports();
  };

  const selectReport = async (reportId) => {
    setLoadingDetail(true);
    setError("");

    try {
      const res = await fetchReport(reportId);
      setResult(res.data);
    } catch {
      setError("This saved report could not be opened.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const removeReport = async (reportId) => {
    if (!window.confirm("Delete this saved audit report?")) return;

    try {
      await deleteReport(reportId);
      if (result?.id === reportId) {
        setResult(null);
      }
      await loadReports();
    } catch {
      setError("Report could not be deleted.");
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <section className="dashboard-stack">
        <div className="dashboard-intro">
          <div>
            <p className="section-kicker">Audit workspace</p>
            <h1>Summarize, save, revisit, and chat with every audit report.</h1>
          </div>
          {result && (
            <button className="btn btn-outline-secondary" onClick={() => setResult(null)}>
              New upload
            </button>
          )}
        </div>

        {error && <div className="dashboard-error">{error}</div>}

        <div className="dashboard-grid">
          <ReportHistory
            reports={reports}
            activeReportId={result?.id}
            loading={loadingReports}
            onSelect={selectReport}
            onDelete={removeReport}
          />

          <div className="dashboard-workspace">
            {loadingDetail && <div className="workspace-loading card-glass">Opening saved report...</div>}

            {!result && !loadingDetail && <UploadPanel onSummary={handleSummary} />}

            {result && !loadingDetail && (
              <>
                <SummaryView
                  fileName={result.file_name || result.file}
                  summary={result.summary}
                  exposure={result.total_financial_exposure}
                  score={result.risk_score_index}
                  findings={result.findings}
                />
                <TableFindings findings={result.findings} summary={result.summary} />
                <RiskDashboard findings={result.findings} />
                <ReportChat reportId={result.id} initialMessages={result.chat_messages || []} />
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
