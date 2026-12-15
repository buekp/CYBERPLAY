import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import cyberplayLogo from "../assets/cyberplay-logo.png";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-logo-lockup">
          <div className="auth-logo-frame">
            <span className="logo-corner logo-corner-tl" />
            <span className="logo-corner logo-corner-tr" />
            <span className="logo-corner logo-corner-bl" />
            <span className="logo-corner logo-corner-br" />

            <div className="auth-logo-inner">
              <img
                src={cyberplayLogo}
                alt="CYBERPLAY"
                className="auth-logo-image"
              />
            </div>
          </div>
          
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">
            <span className="auth-status-dot" />
            PLAYER AUTHENTICATION
          </span>

          <h1>
            WELCOME BACK<span className="heading-period">.</span>
          </h1>

          <p>Access your account and enter the arcade.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">EMAIL ADDRESS</label>

            <div className="auth-input-wrap">
              <span className="auth-input-icon">✉</span>

              <input
                id="login-email"
                className="cyber-input"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">PASSWORD</label>

            <div className="auth-password-wrap auth-input-wrap">
              <span className="auth-input-icon">♙</span>

              <input
                id="login-password"
                className="cyber-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                className="auth-password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="cyber-button auth-submit"
            type="submit"
            disabled={submitting}
          >
            <span>{submitting ? "ACCESSING..." : "ENTER CYBERPLAY"}</span>
            <span className="auth-submit-arrow">»</span>
          </button>
        </form>

        <div className="auth-footer">
          <p>
            New player?{" "}
            <Link to="/register">Create an account</Link>
          </p>
        </div>

        <div className="auth-bottom-label">
          <span>CYBERPLAY NETWORK</span>

          <span className="auth-secure-label">
            <span className="auth-status-dot" />
            SECURE ACCESS
          </span>
        </div>
      </section>
    </main>
  );
}

export default Login;
