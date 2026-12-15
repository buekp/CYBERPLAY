
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import cyberplayLogo from "../assets/cyberplay-logo.png";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please complete all fields.");
      return;
    }

    if (username.trim().length < 3 || username.trim().length > 20) {
      setError("Username must be between 3 and 20 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
      setError("Username can only contain letters, numbers, and underscores.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register(username.trim(), email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create your account. Please try again.");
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
            PLAYER REGISTRATION
          </span>

          <h1>
            JOIN THE GAME<span className="heading-period">.</span>
          </h1>

          <p>Create your account and claim your 100 Cyber Coins.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="register-username">USERNAME</label>

            <div className="auth-input-wrap">
              <span className="auth-input-icon">♙</span>

              <input
                id="register-username"
                className="cyber-input"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                maxLength={20}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="register-email">EMAIL ADDRESS</label>

            <div className="auth-input-wrap">
              <span className="auth-input-icon">✉</span>

              <input
                id="register-email"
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
            <label htmlFor="register-password">PASSWORD</label>

            <div className="auth-password-wrap auth-input-wrap">
              <span className="auth-input-icon">♙</span>

              <input
                id="register-password"
                className="cyber-input"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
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

          <div className="auth-field">
            <label htmlFor="register-confirm-password">CONFIRM PASSWORD</label>

            <div className="auth-password-wrap auth-input-wrap">
              <span className="auth-input-icon">♙</span>

              <input
                id="register-confirm-password"
                className="cyber-input"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                className="auth-password-toggle"
                type="button"
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
              >
                {showConfirmPassword ? "HIDE" : "SHOW"}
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
            <span>{submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}</span>
            <span className="auth-submit-arrow">»</span>
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{" "}
            <Link to="/login">Log in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
