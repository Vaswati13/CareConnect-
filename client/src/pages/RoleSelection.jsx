import { Link } from "react-router-dom";
import {
  HeartPulse,
  Stethoscope,
  UserRound,
  ShieldCheck,
  ArrowRight,
  Activity,
  CheckCircle2,
  Sparkles
} from "lucide-react";

import "./RoleSelection.css";

const CURRENT_YEAR = new Date().getFullYear();

function RoleSelection() {
  return (
    <div className="role-page">
      {/* Animated Ambient Background Layers */}
      <div className="role-bg-grid" aria-hidden="true" />
      <div className="role-bg-orbit" aria-hidden="true" />
      <div className="role-background-shape shape-one" aria-hidden="true" />
      <div className="role-background-shape shape-two" aria-hidden="true" />
      <div className="role-background-shape shape-three" aria-hidden="true" />

      <header className="role-header">
        <Link to="/" className="role-brand">
          <span className="role-logo">
            <HeartPulse size={24} />
          </span>
          <span>
            <strong>CareConnect</strong>
            <small>Your Health Companion</small>
          </span>
        </Link>

        <span className="role-secure">
          <span className="role-live-dot" aria-hidden="true" />
          <ShieldCheck size={16} />
          Secure Healthcare Portal
        </span>
      </header>

      <main className="role-main">
        <div className="role-intro">
          <span className="role-eyebrow">
            <Activity size={15} />
            CONNECTED HEALTHCARE EXPERIENCE
            <Sparkles size={13} className="role-eyebrow-spark" />
          </span>

          <h1>
            Healthcare, <span>Connected.</span>
          </h1>

          <p>
            Welcome to CareConnect. Choose your portal to continue your
            healthcare journey with seamless clinical care and real-time health
            tracking.
          </p>
        </div>

        <div className="role-cards">
          {/* Patient Card — Navy-Purple-Cyan Patient Dashboard Theme */}
          <div className="role-card patient-card">
            <div className="role-card-banner patient-banner">
              <div className="role-card-banner-top">
                <div className="role-card-icon patient-icon">
                  <UserRound size={28} />
                </div>
                <span className="role-portal-chip patient-chip">
                  <span className="role-chip-dot" aria-hidden="true" />
                  Patient Portal
                </span>
              </div>

              <span className="role-card-label">FOR PATIENTS</span>
              <h2>Login as Patient</h2>
            </div>

            <div className="role-card-body">
              <p>
                Book appointments, access medical reports, manage health records
                and stay connected with your doctors.
              </p>

              <div className="role-features">
                <span>
                  <CheckCircle2 size={16} /> Book appointments &amp; AI intake
                </span>
                <span>
                  <CheckCircle2 size={16} /> Access health records &amp; reports
                </span>
                <span>
                  <CheckCircle2 size={16} /> Track vitals &amp; prescriptions
                </span>
              </div>

              <Link to="/login" className="role-button patient-button">
                <span>Continue as Patient</span>
                <ArrowRight size={18} className="role-btn-arrow" />
              </Link>
            </div>
          </div>

          {/* Doctor Card — Dark Teal Green & White Doctor Dashboard Theme */}
          <div className="role-card doctor-card">
            <div className="role-card-banner doctor-banner">
              <div className="role-card-banner-top">
                <div className="role-card-icon doctor-icon">
                  <Stethoscope size={28} />
                </div>
                <span className="role-portal-chip doctor-chip">
                  <span className="role-chip-dot" aria-hidden="true" />
                  Clinical Workspace
                </span>
              </div>

              <span className="role-card-label">
                FOR HEALTHCARE PROFESSIONALS
              </span>
              <h2>Login as Doctor</h2>
            </div>

            <div className="role-card-body">
              <p>
                Manage patients, review medical reports, conduct consultations
                and manage prescriptions and referrals.
              </p>

              <div className="role-features">
                <span>
                  <CheckCircle2 size={16} /> Manage patient appointments &amp; queue
                </span>
                <span>
                  <CheckCircle2 size={16} /> Review patient records &amp; vitals
                </span>
                <span>
                  <CheckCircle2 size={16} /> Issue e-prescriptions &amp; referrals
                </span>
              </div>

              <Link to="/doctor/login" className="role-button doctor-button">
                <span>Continue as Doctor</span>
                <ArrowRight size={18} className="role-btn-arrow" />
              </Link>
            </div>
          </div>
        </div>

        <div className="role-admin">
          <ShieldCheck size={17} />
          <span>Platform administrator?</span>
          <Link to="/admin/login">Admin Login</Link>
        </div>
      </main>

      <footer className="role-footer">
        © {CURRENT_YEAR} CareConnect. All rights reserved.
      </footer>
    </div>
  );
}

export default RoleSelection;
