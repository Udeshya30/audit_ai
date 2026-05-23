import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const riskOrder = ["High", "Medium", "Low"];

const normalizeRisk = (risk = "") => {
  const value = risk.toLowerCase();
  if (value.includes("high")) return "High";
  if (value.includes("medium")) return "Medium";
  return "Low";
};

const compactLabel = (label = "") => {
  return label.length > 34 ? `${label.slice(0, 31)}...` : label;
};

export default function RiskDashboard({ findings = [] }) {
  if (!findings.length) return null;

  const riskCounts = findings.reduce(
    (acc, finding) => {
      const risk = normalizeRisk(finding.risk);
      acc[risk] += 1;
      return acc;
    },
    { High: 0, Medium: 0, Low: 0 }
  );

  const barData = {
    labels: findings.map((finding) => compactLabel(finding.issue || "Finding")),
    datasets: [
      {
        label: "Financial impact (INR lakhs)",
        data: findings.map((finding) => {
          const value = Number(String(finding.impact).replace(/,/g, "")) || 0;
          return Number((value / 100000).toFixed(2));
        }),
        backgroundColor: "#1f6f8b",
        borderRadius: 6,
      },
    ],
  };

  const pieData = {
    labels: riskOrder,
    datasets: [
      {
        data: riskOrder.map((risk) => riskCounts[risk]),
        backgroundColor: ["#b42318", "#d97706", "#0f766e"],
        borderWidth: 0,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: "rgba(15, 23, 42, 0.08)" },
        ticks: { precision: 0 },
      },
      y: {
        grid: { display: false },
        ticks: { color: "#475467" },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 10,
          usePointStyle: true,
        },
      },
    },
  };

  return (
    <section className="risk-panel card-glass fade-in-up">
      <div className="risk-header">
        <div>
          <p className="section-kicker">Risk analytics</p>
          <h2>Exposure overview</h2>
        </div>
        <span className="metric-pill">Automated classification</span>
      </div>

      <div className="risk-grid">
        <div className="chart-card">
          <h3>Risk distribution</h3>
          <div className="pie-chart">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </div>
        <div className="chart-card chart-card-wide">
          <h3>Financial exposure by issue (INR lakhs)</h3>
          <div className="bar-chart">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>
    </section>
  );
}
