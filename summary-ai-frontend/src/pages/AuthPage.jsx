import { useState } from "react";
import { FiArrowLeft, FiLock, FiMail, FiUser } from "react-icons/fi";
import { forgotPassword, login, resetPassword, signup } from "../api/auditApi";
import "../styles/auth.scss";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  resetToken: "",
};

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessage("");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        ensurePasswordMatch(form.password, form.confirmPassword);
        const res = await signup({
          name: form.name,
          email: form.email,
          password: form.password,
        });
        onAuthSuccess(res.data);
        return;
      }

      if (mode === "forgot") {
        const res = await forgotPassword(form.email);
        if (res.data.reset_token) {
          updateForm("resetToken", res.data.reset_token);
          setMode("reset");
          setMessage("Reset token generated for this local environment.");
        } else {
          setMessage(res.data.message);
        }
        return;
      }

      if (mode === "reset") {
        ensurePasswordMatch(form.password, form.confirmPassword);
        await resetPassword(form.resetToken, form.password);
        setMode("login");
        setMessage("Password reset complete. Sign in with the new password.");
        updateForm("password", "");
        updateForm("confirmPassword", "");
        return;
      }

      const res = await login({ email: form.email, password: form.password });
      onAuthSuccess(res.data);
    } catch (authError) {
      setError(authError?.response?.data?.detail || authError.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="auth-logo">Audit<span>AI</span></div>
        <p className="section-kicker">Secure audit intelligence</p>
        <h1>Neumorphic workspace for persistent audit reports and report chat.</h1>
        <p>
          Sign in to keep generated summaries, risk scores, findings, exports, and
          report-specific conversations attached to your account.
        </p>
      </section>

      <section className="auth-card" aria-label="Authentication form">
        <div className="auth-card-header">
          {(isForgot || isReset) && (
            <button className="icon-link" type="button" onClick={() => switchMode("login")}>
              <FiArrowLeft aria-hidden="true" />
              Back
            </button>
          )}
          <h2>{getTitle(mode)}</h2>
          <p>{getSubtitle(mode)}</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {isSignup && (
            <label>
              <span>Full name</span>
              <div className="auth-input">
                <FiUser aria-hidden="true" />
                <input
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  placeholder="Audit Manager"
                />
              </div>
            </label>
          )}

          {!isReset && (
            <label>
              <span>Email</span>
              <div className="auth-input">
                <FiMail aria-hidden="true" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)}
                  required
                  placeholder="you@company.com"
                />
              </div>
            </label>
          )}

          {isReset && (
            <label>
              <span>Reset token</span>
              <div className="auth-input">
                <FiLock aria-hidden="true" />
                <input
                  value={form.resetToken}
                  onChange={(event) => updateForm("resetToken", event.target.value)}
                  required
                  placeholder="Paste reset token"
                />
              </div>
            </label>
          )}

          {!isForgot && (
            <label>
              <span>{isReset ? "New password" : "Password"}</span>
              <div className="auth-input">
                <FiLock aria-hidden="true" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => updateForm("password", event.target.value)}
                  minLength={8}
                  required
                  placeholder="Minimum 8 characters"
                />
              </div>
            </label>
          )}

          {(isSignup || isReset) && (
            <label>
              <span>Confirm password</span>
              <div className="auth-input">
                <FiLock aria-hidden="true" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(event) => updateForm("confirmPassword", event.target.value)}
                  minLength={8}
                  required
                  placeholder="Repeat password"
                />
              </div>
            </label>
          )}

          {message && <div className="auth-message">{message}</div>}
          {error && <div className="auth-error">{error}</div>}

          <button className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? "Please wait..." : getButtonLabel(mode)}
          </button>
        </form>

        <div className="auth-switcher">
          {mode === "login" && (
            <>
              <button type="button" onClick={() => switchMode("forgot")}>Forgot password?</button>
              <span />
              <button type="button" onClick={() => switchMode("signup")}>Create account</button>
            </>
          )}
          {mode === "signup" && (
            <button type="button" onClick={() => switchMode("login")}>Already have an account?</button>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <button type="button" onClick={() => switchMode("reset")}>I already have a reset token</button>
          )}
        </div>
      </section>
    </main>
  );
}

function ensurePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    throw new Error("Passwords do not match.");
  }
}

function getTitle(mode) {
  if (mode === "signup") return "Create your workspace";
  if (mode === "forgot") return "Recover access";
  if (mode === "reset") return "Reset password";
  return "Welcome back";
}

function getSubtitle(mode) {
  if (mode === "signup") return "Set up a secure account for saved audit intelligence.";
  if (mode === "forgot") return "Generate a reset token for your local environment.";
  if (mode === "reset") return "Use the reset token and choose a new password.";
  return "Sign in to view your saved reports and continue analysis.";
}

function getButtonLabel(mode) {
  if (mode === "signup") return "Create account";
  if (mode === "forgot") return "Send reset instructions";
  if (mode === "reset") return "Reset password";
  return "Sign in";
}
