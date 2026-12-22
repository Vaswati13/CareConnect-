import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Lock, Mail, Eye, EyeOff, HeartPulse } from "lucide-react";
import "./adminTheme.css";
import "./AdminLogin.css";
import { adminAuthApi } from "../../services/api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await adminAuthApi.login({
        email,
        password
      });

      const data = response.data;

      if (!data.success || !data.token || data.admin?.role !== "admin") {
        throw new Error("Invalid admin authentication response");
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.admin));

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Admin login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-theme-scope admin-login-page">
      <div className="admin-login-brand-panel">
        <div className="admin-login-decor" aria-hidden="true">
          <span className="admin-login-orb admin-login-orb-1" />
          <span className="admin-login-orb admin-login-orb-2" />
        </div>

        <div className="admin-brand">
          <div className="admin-brand-icon">
            <HeartPulse size={26} />
          </div>
          <div>
            <h2>CareConnect</h2>
            <span>Healthcare Management System</span>
          </div>
        </div>

        <div className="admin-brand-content">
          <div className="admin-shield">
            <ShieldCheck size={44} />
          </div>

          <h1>Administrator Portal</h1>

          <p>
            Manage healthcare operations, monitor appointments,
            coordinate doctors and hospitals, and oversee the
            CareConnect platform from one secure workspace.
          </p>

          <div className="admin-security-note">
            <Lock size={18} />
            <span>Secure access for authorized administrators only.</span>
          </div>
        </div>

        <span className="admin-brand-footer">
          CareConnect · Connecting Patients, Doctors &amp; Hospitals
        </span>
      </div>

      <div className="admin-login-form-panel">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="admin-login-heading">
            <button
              type="button"
              className="admin-login-back-button"
              onClick={() => navigate("/portals")}
            >
              <ArrowLeft size={16} />
              Back to Login Portal
            </button>

            <div className="admin-mobile-brand">
              <span className="admin-mobile-brand-badge">
                <HeartPulse size={22} />
              </span>
              <strong>CareConnect</strong>
            </div>

            <span className="admin-login-label">ADMINISTRATOR ACCESS</span>
          </div>

          <h2>Welcome Back</h2>

          <p className="admin-login-description">
            Sign in with your administrator credentials to continue.
          </p>

          <div className="admin-input-group">
            <label htmlFor="admin-email">Email Address</label>
            <div className="admin-input-wrapper">
              <Mail size={18} />
              <input
                id="admin-email"
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="admin-input-group">
            <label htmlFor="admin-password">Password</label>
            <div className="admin-input-wrapper">
              <Lock size={18} />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Sign In to Admin Portal"}
          </button>

          <div className="admin-login-bottom">
            <ShieldCheck size={16} />
            <span>Protected Administrator Login</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
