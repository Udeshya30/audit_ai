import { FiLogOut, FiShield, FiUser } from "react-icons/fi";
import "../styles/topbar.scss";

export default function Topbar({ user, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        <h5>Internal Audit Intelligence Dashboard</h5>
        <p>Saved reports, risk exposure, findings review, and report chat</p>
      </div>

      <div className="topbar-actions">
        <span className="topbar-status">
          <FiShield aria-hidden="true" />
          Ready
        </span>
        <div className="topbar-user">
          <div className="topbar-avatar" aria-label="User profile">
            <FiUser size={18} />
          </div>
          <span>{user?.name || "Auditor"}</span>
        </div>
        <button className="topbar-logout" type="button" onClick={onLogout} aria-label="Sign out">
          <FiLogOut aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
