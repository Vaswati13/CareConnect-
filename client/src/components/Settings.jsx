
import { useState } from "react";
import "./Settings.css";

function Settings() {
  const [preferences, setPreferences] = useState({
    appointmentNotifications: true,
    queueNotifications: true,
    emailNotifications: false
  });

  const handleToggle = (name) => {
    setPreferences((previous) => ({
      ...previous,
      [name]: !previous[name]
    }));
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Manage your CareConnect preferences.</p>
      </div>

      <div className="settings-card">
        <h3>Notification Preferences</h3>
        <p>Choose which notifications you want to receive.</p>

        <div className="settings-option">
          <div>
            <strong>Appointment Notifications</strong>
            <span>Updates about your appointments.</span>
          </div>
          <input
            type="checkbox"
            checked={preferences.appointmentNotifications}
            onChange={() => handleToggle("appointmentNotifications")}
          />
        </div>

        <div className="settings-option">
          <div>
            <strong>Queue Notifications</strong>
            <span>Updates about your queue status.</span>
          </div>
          <input
            type="checkbox"
            checked={preferences.queueNotifications}
            onChange={() => handleToggle("queueNotifications")}
          />
        </div>

        <div className="settings-option">
          <div>
            <strong>Email Notifications</strong>
            <span>Receive updates through email.</span>
          </div>
          <input
            type="checkbox"
            checked={preferences.emailNotifications}
            onChange={() => handleToggle("emailNotifications")}
          />
        </div>
      </div>

      <div className="settings-card">
        <h3>Account & Privacy</h3>
        <p>Your account security information.</p>

        <div className="settings-info">
          <strong>Password Security</strong>
          <span>Your password is securely stored using hashing.</span>
        </div>

        <div className="settings-info">
          <strong>Account Privacy</strong>
          <span>Your patient records are accessible through your authenticated account.</span>
        </div>
      </div>

      <p className="settings-note">
        Notification preferences currently apply only while this page is open.
        Persistent settings will be added through the backend.
      </p>
    </div>
  );
}

export default Settings;
