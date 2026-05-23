import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "../styles/layout.scss";

export default function Layout({ children, user, onLogout }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="shell-main">
        <Topbar user={user} onLogout={onLogout} />
        <div className="shell-content fade-in-up">
          {children}
        </div>
      </div>
    </div>
  );
}
