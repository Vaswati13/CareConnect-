import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  User,
  Mail,
  ShieldCheck,
  Lock,
  Save,
  Eye,
  EyeOff,
  ArrowLeft
} from "lucide-react";

import { adminAuthApi } from "../../services/api";
import "./AdminSettings.css";

function AdminSettings() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const setLayoutAdmin = outletContext.setAdmin;

  const [admin, setAdmin] = useState(null);
  const [profile, setProfile] = useState({ name: "", email: "" });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await adminAuthApi.getProfile();
      const adminData = response.data.admin;

      setAdmin(adminData);
      setProfile({
        name: adminData.name || "",
        email: adminData.email || ""
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!profile.name.trim() || !profile.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await adminAuthApi.updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim()
      });

      const updatedAdmin = response.data.admin;

      setAdmin(updatedAdmin);
      setProfile({
        name: updatedAdmin.name,
        email: updatedAdmin.email
      });

      const storedAdmin = JSON.parse(
        localStorage.getItem("adminUser") || "{}"
      );

      const mergedAdmin = {
        ...storedAdmin,
        name: updatedAdmin.name,
        email: updatedAdmin.email
      };

      localStorage.setItem("adminUser", JSON.stringify(mergedAdmin));

      if (typeof setLayoutAdmin === "function") {
        setLayoutAdmin((prev) => ({ ...(prev || {}), ...mergedAdmin }));
      }

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setError("Please fill all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await adminAuthApi.changePassword(passwords);

      setMessage(
        response.data.message ||
          "Password changed. Please login again."
      );

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");

      setTimeout(() => {
        navigate("/admin/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <div className="admin-settings-loading">Loading settings...</div>;
  }

  return (
    <div className="admin-settings-page">
      <div className="settings-heading">
        <div>
          <h1>Account Settings</h1>
          <p>Manage your admin profile and account security.</p>
        </div>

        <button
          className="settings-back-btn"
          onClick={() => navigate("/admin/dashboard")}
        >
          <ArrowLeft size={16} /> Dashboard
        </button>
      </div>

      {message && <div className="settings-success">{message}</div>}
      {error && <div className="settings-error">{error}</div>}

      <div className="settings-grid">
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon">
              <User size={20} />
            </div>
            <div>
              <h2>Admin Profile</h2>
              <p>Your registered administrator information.</p>
            </div>
          </div>

          <div className="admin-profile-summary">
            <div className="admin-avatar">
              {admin?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
            <div>
              <h3>{admin?.name}</h3>
              <p>{admin?.email}</p>
              <span><ShieldCheck size={14} /> Administrator</span>
            </div>
          </div>

          <div className="settings-id-row">
            <span>Admin ID</span>
            <strong>{admin?._id || admin?.id || "Not available"}</strong>
          </div>

          <form onSubmit={handleProfileSubmit}>
            <label>Full Name</label>
            <div className="settings-input-wrap">
              <User size={17} />
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter admin name"
                required
              />
            </div>

            <label>Email Address</label>
            <div className="settings-input-wrap">
              <Mail size={17} />
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="Enter admin email"
                required
              />
            </div>

            <button className="settings-primary-btn" type="submit" disabled={saving}>
              <Save size={17} />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon">
              <Lock size={20} />
            </div>
            <div>
              <h2>Change Password</h2>
              <p>Update your password to keep your account secure.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit}>
            <label>Current Password</label>
            <div className="settings-input-wrap">
              <Lock size={17} />
              <input
                type={showPasswords ? "text" : "password"}
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                required
              />
            </div>

            <label>New Password</label>
            <div className="settings-input-wrap">
              <Lock size={17} />
              <input
                type={showPasswords ? "text" : "password"}
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                placeholder="Minimum 8 characters"
                required
              />
            </div>

            <label>Confirm New Password</label>
            <div className="settings-input-wrap">
              <Lock size={17} />
              <input
                type={showPasswords ? "text" : "password"}
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Re-enter new password"
                required
              />
              <button
                type="button"
                className="password-eye-btn"
                onClick={() => setShowPasswords(!showPasswords)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
              >
                {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <p className="password-hint">
              Your new password must contain at least 8 characters.
            </p>

            <button
              className="settings-primary-btn"
              type="submit"
              disabled={changingPassword}
            >
              <ShieldCheck size={17} />
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AdminSettings;
