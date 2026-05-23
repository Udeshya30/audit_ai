import "../styles/table.scss";

const formatImpact = (value) => {
  const amount = Number(String(value).replace(/,/g, "")) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const riskClass = (risk = "") => {
  const normalized = risk.toLowerCase();
  if (normalized.includes("high")) return "risk-high";
  if (normalized.includes("medium")) return "risk-medium";
  return "risk-low";
};

export default function TableFindings({ findings = [], summary = "" }) {
  const rawFindings = summary.split("============ LAYER 2")[1]?.trim();

  return (
    <section className="findings-panel card-glass fade-in-up">
      <div className="findings-header">
        <div>
          <p className="section-kicker">Control observations</p>
          <h2>Findings register</h2>
        </div>
        <span className="metric-pill">{findings.length} parsed findings</span>
      </div>

      {findings.length > 0 ? (
        <div className="findings-table-wrap">
          <table className="findings-table">
            <thead>
              <tr>
                <th>Issue</th>
                <th>Financial impact</th>
                <th>Risk</th>
                <th>Root cause</th>
              </tr>
            </thead>
            <tbody>
              {findings.map((finding, index) => (
                <tr key={`${finding.issue}-${index}`}>
                  <td data-label="Issue">{finding.issue || "Not specified"}</td>
                  <td data-label="Financial impact">{formatImpact(finding.impact)}</td>
                  <td data-label="Risk">
                    <span className={`finding-risk ${riskClass(finding.risk)}`}>
                      {finding.risk || "Low"}
                    </span>
                  </td>
                  <td data-label="Root cause">{finding.root_cause || "Not specified"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="findings-empty">
          {rawFindings || "No structured findings were detected in this report."}
        </div>
      )}
    </section>
  );
}
