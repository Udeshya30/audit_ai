import { FiFileText, FiLayers, FiPieChart, FiSettings } from "react-icons/fi";
import "../styles/sidebar.scss";

const navItems = [
  { label: "Summary", icon: FiFileText, active: true },
  { label: "Analytics", icon: FiPieChart },
  { label: "Reports", icon: FiLayers },
  { label: "Settings", icon: FiSettings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Audit<span>AI</span>
      </div>

      <nav className="sidebar-nav" aria-label="Primary">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              className={item.active ? "active" : ""}
              type="button"
              aria-current={item.active ? "page" : undefined}
            >
              <Icon aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">v1.0 - Internal Audit</div>
    </aside>
  );
}
