
import { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate
} from "react-router-dom";
import { ArrowLeft, Cross, HeartPulse, ShieldCheck } from "lucide-react";
import { authApi } from "./services/api";
import { getApiErrorMessage } from "./utils/formatters";
import PortalLayout from "./components/layout/PortalLayout";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import HealthRecordsPage from "./pages/HealthRecordsPage";
import MedicalReportsPage from "./pages/MedicalReportsPage";
import HealthTrackingPage from "./pages/HealthTrackingPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import UpcomingAppointmentsPage from "./pages/UpcomingAppointmentsPage";
import AppointmentHistoryPage from "./pages/AppointmentHistoryPage";
import NotificationsPage from "./pages/NotificationsPage";
import HelpSupportPage from "./pages/HelpSupportPage";
import SettingsPage from "./pages/SettingsPage";
import "./App.css";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProtectedAdminRoute from "./components/admin/ProtectedAdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import PatientsManagement from "./pages/admin/PatientsManagement";
import DoctorsManagement from "./pages/admin/DoctorsManagement";
import HospitalsManagement from "./pages/admin/HospitalsManagement";
import AppointmentsManagement from "./pages/admin/AppointmentsManagement";
import AdminSettings from "./pages/admin/AdminSettings";

import RoleSelection from "./pages/RoleSelection";
import LandingPage from "./pages/LandingPage";

import DoctorLogin from "./pages/doctor/DoctorLogin";
import ProtectedDoctorRoute from "./components/doctor/ProtectedDoctorRoute";
import DoctorLayout from "./components/doctor/DoctorLayout";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import DoctorPatientDetails from "./pages/doctor/DoctorPatientDetails";
import DoctorReports from "./pages/doctor/DoctorReports";
import DoctorQueue from "./pages/doctor/DoctorQueue";
import DoctorReferrals from "./pages/doctor/DoctorReferrals";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorSettings from "./pages/doctor/DoctorSettings";
function AuthScreen({ onAuthenticated }) {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isLogin && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      if (isLogin) {
        const response = await authApi.login({
          email: form.email,
          password: form.password
        });

        const { token, patient } = response.data;

        if (token) {
          localStorage.setItem("token", token);
        }

        onAuthenticated(patient);
      } else {
        const response = await authApi.register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          confirmPassword: form.confirmPassword
        });

        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
          onAuthenticated(response.data.patient);
        } else {
          setIsLogin(true);
          setForm((prev) => ({
            ...prev,
            password: "",
            confirmPassword: ""
          }));

          setSuccess(
            response.data.message ||
              "Registration successful! Please sign in with your email and password."
          );
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to complete request."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cc-auth-page">
      <div className="cc-auth-left">
        <div className="cc-auth-brand">
          <span className="cc-auth-brand-mark">
            <Cross size={18} strokeWidth={2.5} />
          </span>

          <div>
            <strong>CareConnect</strong>
            <span>Your Health Companion</span>
          </div>
        </div>

        <div className="cc-auth-hero">
          <span className="cc-auth-pill">
            <ShieldCheck size={14} />
            Patient Health Portal
          </span>

          <h1>
            Your Health,
            <br />
            <span className="cc-auth-hero-accent">Our Priority.</span>
          </h1>

          <p>
            Connect with healthcare professionals, schedule appointments across
            Odisha &amp; Indian hospitals, use voice &amp; AI symptom intake,
            and manage your records in one unified portal.
          </p>

          <div className="cc-auth-visual">
            <div className="cc-auth-visual-card">
              <HeartPulse size={36} />

              <div>
                <strong>Smart Care Workspace</strong>
                <span>
                  Appointments · Vitals Charts · Voice &amp; AI Intake
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="cc-auth-footer">
          Healthcare management made simpler, clearer, and more connected.
        </p>
      </div>

      <div className="cc-auth-right">
        <div className="cc-auth-card">
          <button
            type="button"
            className="cc-auth-back-button"
            onClick={() => navigate("/portals")}
          >
            <ArrowLeft size={16} />
            Back to Login Portal
          </button>

          <h2>{isLogin ? "Welcome back" : "Create patient account"}</h2>

          <p className="cc-auth-subtitle">
            {isLogin
              ? "Sign in to access your CareConnect patient dashboard."
              : "Register to receive your permanent CareConnect Patient ID."}
          </p>

          <div className="cc-auth-tabs">
            <button
              type="button"
              className={isLogin ? "active" : ""}
              onClick={() => switchMode(true)}
            >
              Login
            </button>

            <button
              type="button"
              className={!isLogin ? "active" : ""}
              onClick={() => switchMode(false)}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="cc-auth-form">
            {!isLogin && (
              <>
                <div className="cc-field">
                  <label className="cc-label" htmlFor="auth-name">
                    Full Name
                  </label>

                  <input
                    id="auth-name"
                    name="name"
                    className="cc-input"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="cc-field">
                  <label className="cc-label" htmlFor="auth-phone">
                    Phone Number
                  </label>

                  <input
                    id="auth-phone"
                    name="phone"
                    className="cc-input"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <div className="cc-field">
              <label className="cc-label" htmlFor="auth-email">
                Email Address
              </label>

              <input
                id="auth-email"
                type="email"
                name="email"
                className="cc-input"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="auth-password">
                Password
              </label>

              <input
                id="auth-password"
                type="password"
                name="password"
                className="cc-input"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            {!isLogin && (
              <div className="cc-field">
                <label className="cc-label" htmlFor="auth-confirm">
                  Confirm Password
                </label>

                <input
                  id="auth-confirm"
                  type="password"
                  name="confirmPassword"
                  className="cc-input"
                  placeholder="Confirm password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            {error && (
              <div className="cc-alert cc-alert-error">
                {error}
              </div>
            )}

            {success && (
              <div className="cc-alert cc-alert-success">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="cc-btn cc-btn-primary cc-auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                ? "Login to Account"
                : "Create Account"}
            </button>
          </form>

          <p className="cc-auth-switch">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(!isLogin)}
            >
              {isLogin ? "Register" : "Login"}
            </button>
          </p>

          <p className="cc-auth-terms">
            By continuing, you agree to CareConnect&apos;s Terms &amp; Privacy
            Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ patient, children }) {
  const token = localStorage.getItem("token");

  if (!patient || !token || token === "undefined" || token === "null") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  const [patient, setPatient] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    if (!token || token === "undefined" || token === "null") {
      localStorage.removeItem("token");

      Promise.resolve().then(() => {
        if (active) {
          setPatient(null);
          setCheckingSession(false);
        }
      });

      return () => {
        active = false;
      };
    }

    authApi
      .getProfile()
      .then((response) => {
        if (active) setPatient(response.data.patient);
      })
      .catch(() => {
        localStorage.removeItem("token");

        if (active) setPatient(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    setPatient(null);
  }, []);

  if (checkingSession) {
    return (
      <div className="cc-session-loader">
        <div className="cc-spinner" />
        <span>Verifying CareConnect session...</span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/portals" element={<RoleSelection />} />

        <Route path="/doctor/login" element={<DoctorLogin />} />

        {/* DOCTOR PORTAL ROUTES */}
        <Route element={<ProtectedDoctorRoute />}>
          <Route element={<DoctorLayout />}>
            <Route
              path="/doctor/dashboard"
              element={<DoctorDashboard />}
            />

            <Route
              path="/doctor/patients"
              element={<DoctorPatients />}
            />

            <Route
              path="/doctor/appointments"
              element={<DoctorAppointments />}
            />

            {/* Dedicated patient details page */}
            <Route
              path="/doctor/patient-details/:patientId"
              element={<DoctorPatientDetails />}
            />

            {/* Existing sidebar route preserved */}
            <Route
  path="/doctor/patient-details"
  element={<Navigate to="/doctor/patients" replace />}
/>

           <Route path="/doctor/reports" element={<DoctorReports />} />

            <Route
  path="/doctor/follow-ups"
  element={<Navigate to="/doctor/patients" replace />}
/>

            <Route
  path="/doctor/queue"
  element={<DoctorQueue />}
/>

            <Route
  path="/doctor/profile"
  element={<DoctorProfile />}
/>

            <Route
              path="/doctor/referrals"
              element={<DoctorReferrals />}
            />

            <Route
              path="/doctor/settings"
              element={<DoctorSettings />}
            />
            
          </Route>
        </Route>

        {/* ADMIN PORTAL ROUTES */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/admin"
              element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/patients"
              element={<PatientsManagement />}
            />

            <Route
              path="/admin/doctors"
              element={<DoctorsManagement />}
            />

            <Route
              path="/admin/hospitals"
              element={<HospitalsManagement />}
            />

            <Route
              path="/admin/appointments"
              element={<AppointmentsManagement />}
            />

            <Route
              path="/admin/settings"
              element={<AdminSettings />}
            />
          </Route>
        </Route>

        {/* PATIENT LOGIN AND REGISTRATION */}
        <Route
          path="/login"
          element={
            patient ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthScreen onAuthenticated={setPatient} />
            )
          }
        />

        {/* PATIENT PORTAL ROUTES */}
        <Route
          element={
            <ProtectedRoute patient={patient}>
              <PortalLayout
                patient={patient}
                onPatientUpdated={setPatient}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route
            path="/health-records"
            element={<HealthRecordsPage />}
          />

          <Route
            path="/medical-reports"
            element={<MedicalReportsPage />}
          />

          <Route
            path="/health-tracking"
            element={<HealthTrackingPage />}
          />

          <Route
            path="/book-appointment"
            element={<BookAppointmentPage />}
          />

          <Route
            path="/upcoming-appointments"
            element={<UpcomingAppointmentsPage />}
          />

          <Route
            path="/appointment-history"
            element={<AppointmentHistoryPage />}
          />

          <Route
            path="/symptom-assessment"
            element={<Navigate to="/book-appointment" replace />}
          />

          <Route
            path="/voice-symptom-input"
            element={<Navigate to="/book-appointment" replace />}
          />

          <Route
            path="/ai-symptom-suggestions"
            element={<Navigate to="/book-appointment" replace />}
          />

          <Route
            path="/notifications"
            element={<NotificationsPage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

          <Route
            path="/help-support"
            element={<HelpSupportPage />}
          />
        </Route>

        {/* FALLBACK ROUTE */}
        <Route
          path="*"
          element={
            <Navigate
              to={patient ? "/dashboard" : "/login"}
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
