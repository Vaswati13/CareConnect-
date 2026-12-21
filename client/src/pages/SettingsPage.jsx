import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Bell,
  KeyRound,
  LogOut,
  Save,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { authApi } from "../services/api";
import {
  ErrorBanner,
  PageHeader,
  SuccessBanner
} from "../components/common/StateViews";
import { getApiErrorMessage } from "../utils/formatters";
import "./SettingsPage.css";

function SettingsPage() {
  const navigate = useNavigate();
  const { patient, onPatientUpdated, onLogout } = useOutletContext();

  const [preferences, setPreferences] = useState(() => ({
    appointmentNotifications:
      patient?.preferences?.appointmentNotifications ?? true,
    emailNotifications: patient?.preferences?.emailNotifications ?? false,
    smsReminders: patient?.preferences?.smsReminders ?? true
  }));

  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState("");
  const [prefsErr, setPrefsErr] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const handleToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSavePreferences = async () => {
    try {
      setSavingPrefs(true);
      setPrefsMsg("");
      setPrefsErr("");
      const response = await authApi.updatePreferences(preferences);
      if (onPatientUpdated && patient) {
        onPatientUpdated({
          ...patient,
          preferences: response.data.preferences
        });
      }
      setPrefsMsg(response.data.message || "Preferences saved to MongoDB.");
    } catch (err) {
      setPrefsErr(getApiErrorMessage(err, "Unable to save preferences."));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (passwordForm.newPassword.length < 6) {
      setPwErr("New password must contain at least 6 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      const response = await authApi.changePassword(passwordForm);
      setPwMsg(response.data.message || "Password changed successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: ""
      });
    } catch (err) {
      setPwErr(getApiErrorMessage(err, "Unable to change password."));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="cc-page">
      <PageHeader
        title="Settings"
        subtitle="Manage your persisted account preferences, password security, and active session."
        actions={
          <button
            type="button"
            className="cc-btn cc-btn-secondary"
            onClick={() => navigate("/profile")}
          >
            <UserRound size={15} />
            Edit Personal Profile
          </button>
        }
      />

      <div className="cc-settings-grid">
        {/* Account & Notification Preferences */}
        <section className="cc-card cc-card-padded">
          <div className="cc-settings-head">
            <div className="cc-settings-icon">
              <Bell size={18} />
            </div>
            <div>
              <h3>Account &amp; Notification Preferences</h3>
              <p>Saved directly to your CareConnect patient profile in MongoDB.</p>
            </div>
          </div>

          <SuccessBanner message={prefsMsg} />
          <ErrorBanner message={prefsErr} />

          <div className="cc-settings-list" style={{ marginTop: prefsMsg || prefsErr ? 12 : 0 }}>
            <label className="cc-settings-row">
              <div>
                <strong>Appointment Notifications</strong>
                <span>Updates when bookings are confirmed, rescheduled, or cancelled.</span>
              </div>
              <input
                type="checkbox"
                className="cc-switch"
                checked={preferences.appointmentNotifications}
                onChange={() => handleToggle("appointmentNotifications")}
              />
            </label>

            <label className="cc-settings-row">
              <div>
                <strong>Email Notifications</strong>
                <span>Summary updates delivered to {patient?.email}.</span>
              </div>
              <input
                type="checkbox"
                className="cc-switch"
                checked={preferences.emailNotifications}
                onChange={() => handleToggle("emailNotifications")}
              />
            </label>

            <label className="cc-settings-row">
              <div>
                <strong>SMS Appointment Reminders</strong>
                <span>Reminders associated with {patient?.phone}.</span>
              </div>
              <input
                type="checkbox"
                className="cc-switch"
                checked={preferences.smsReminders}
                onChange={() => handleToggle("smsReminders")}
              />
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={handleSavePreferences}
              disabled={savingPrefs}
            >
              <Save size={15} />
              {savingPrefs ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </section>

        {/* Change Password */}
        <section className="cc-card cc-card-padded">
          <div className="cc-settings-head">
            <div className="cc-settings-icon">
              <KeyRound size={18} />
            </div>
            <div>
              <h3>Change Password</h3>
              <p>Update your account password securely using bcrypt hashing.</p>
            </div>
          </div>

          <SuccessBanner message={pwMsg} />
          <ErrorBanner message={pwErr} />

          <form
            onSubmit={handleChangePassword}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 13,
              marginTop: pwMsg || pwErr ? 12 : 0
            }}
          >
            <div className="cc-field">
              <label className="cc-label" htmlFor="pw-current">
                Current Password <span className="cc-required">*</span>
              </label>
              <input
                id="pw-current"
                type="password"
                className="cc-input"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value
                  }))
                }
                required
              />
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="pw-new">
                New Password <span className="cc-required">*</span>
              </label>
              <input
                id="pw-new"
                type="password"
                className="cc-input"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value
                  }))
                }
                minLength={6}
                required
              />
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="pw-confirm">
                Confirm New Password <span className="cc-required">*</span>
              </label>
              <input
                id="pw-confirm"
                type="password"
                className="cc-input"
                value={passwordForm.confirmNewPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    confirmNewPassword: e.target.value
                  }))
                }
                minLength={6}
                required
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
              <button
                type="submit"
                className="cc-btn cc-btn-primary"
                disabled={savingPassword}
              >
                <KeyRound size={15} />
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Session & Privacy Card */}
      <section className="cc-card cc-card-padded">
        <div className="cc-settings-logout-box" style={{ marginTop: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ShieldCheck size={20} style={{ color: "var(--violet-electric)" }} />
            <div>
              <strong style={{ color: "var(--text-primary)" }}>
                Active JWT Session · {patient?.name} ({patient?.patientId})
              </strong>
              <span>Sign out of your CareConnect patient session on this device.</span>
            </div>
          </div>
          <button
            type="button"
            className="cc-btn cc-btn-danger-soft"
            onClick={onLogout}
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
