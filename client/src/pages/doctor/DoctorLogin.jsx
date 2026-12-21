
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  HeartPulse,
  Stethoscope,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  Activity
} from "lucide-react";

import { doctorAuthApi } from "../../services/api";
import doctorIllustration from "../../assets/doctor-login-illustration.jpg";
import "./DoctorLogin.css";
import "../../components/doctor/DoctorTheme.css";

function DoctorLogin() {
  const navigate = useNavigate();

  const [doctorId, setDoctorId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!doctorId.trim() || !password) {
      setError("Please enter Doctor ID and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await doctorAuthApi.login({
        doctorId: doctorId.trim(),
        password
      });

      const { token, doctor } = response.data;

      localStorage.setItem("doctorToken", token);
      localStorage.setItem("doctorUser", JSON.stringify(doctor));

      navigate("/doctor/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="doctor-login-page">
      {/* Left Side: Dark Teal Green Gradient Hero with Doctor */}
      <section className="doctor-login-left">
        <div className="doctor-login-brand-row">
          <div className="doctor-login-logo">
            <HeartPulse size={24} />
          </div>
          <div>
            <strong>CareConnect</strong>
            <span>Doctor Clinical Portal</span>
          </div>
        </div>

        <div className="doctor-login-hero-content">
          <span className="doctor-login-pill">
            <Stethoscope size={14} />
            Authorized Clinician Workspace
          </span>

          <h1>
            Precision Care,
            <br />
            <span className="doctor-login-hero-accent">Connected.</span>
          </h1>

          <p>
            Manage daily consultations, review patient vitals and medical
            reports, issue e-prescriptions, and coordinate specialist referrals
            from one unified dashboard.
          </p>

          <div className="doctor-login-visual-frame">
            <img
              src={doctorIllustration}
              alt="Doctor using CareConnect digital tablet"
              className="doctor-login-illustration"
            />
            <div className="doctor-login-visual-badge">
              <Activity size={16} />
              <span>Consultations · Vitals · e-Prescriptions</span>
            </div>
          </div>
        </div>

        <p className="doctor-login-left-footer">
          Healthcare management made clearer, faster, and more connected.
        </p>
      </section>

      {/* Right Side: Login Form (Doctor ID & Password) */}
      <section className="doctor-login-right">
        <div className="doctor-login-top-nav">
          <Link to="/" className="doctor-back-link">
            <ArrowLeft size={17} /> Back to Portal Selection
          </Link>
        </div>

        <div className="doctor-login-card-wrap">
          <div className="doctor-login-card">
            <div className="doctor-login-icon">
              <Stethoscope size={26} />
            </div>

            <h1>Doctor Login</h1>
            <p className="doctor-login-subtitle">
              Sign in to access your professional dashboard.
            </p>

            <form onSubmit={handleLogin}>
              <label htmlFor="doctor-id-input">Doctor ID</label>
              <input
                id="doctor-id-input"
                type="text"
                placeholder="Enter your unique Doctor ID"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                autoComplete="username"
              />

              <label htmlFor="doctor-password-input">Password</label>

              <div className="doctor-password-field">
                <input
                  id="doctor-password-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="doctor-password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {error && (
                <div className="doctor-login-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="doctor-login-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Login to Dashboard"}
              </button>
            </form>

            <div className="doctor-login-security">
              <ShieldCheck size={17} />
              Secure access for authorized doctors only
            </div>

            <p className="doctor-contact-admin">
              Don&apos;t have login credentials? Contact your Administrator.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DoctorLogin;
