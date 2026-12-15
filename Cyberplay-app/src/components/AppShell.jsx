
import { Link } from "react-router-dom";
import cyberplayLogo from "../assets/cyberplay-logo.png";

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

function AppShell({ children, username = "PLAYER", coins = 0 }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link
          to="/dashboard"
          className="app-brand"
          aria-label="CYBERPLAY home"
        >
          <img
            src={cyberplayLogo}
            alt="CYBERPLAY"
            className="app-brand-logo"
          />
        </Link>

        <div className="app-header-actions">
          <div
            className="app-coin-display"
            aria-label={`${formatNumber(coins)} Cyber Coins`}
          >
            <span className="app-coin-icon">◈</span>
            <span className="app-coin-value">{formatNumber(coins)}</span>
            <span className="app-coin-label">CYBER COINS</span>
          </div>

          <Link to="/profile" className="app-profile-link">
            <span className="app-profile-avatar">
              {username.charAt(0).toUpperCase()}
            </span>
            <span className="app-profile-name">{username}</span>
            <span className="app-profile-arrow">⌄</span>
          </Link>
        </div>
      </header>

      <main className="app-shell-main">
        {children}
      </main>
    </div>
  );
}

export default AppShell;
