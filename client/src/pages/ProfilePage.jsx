import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CalendarCheck,
  Edit3,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  X
} from "lucide-react";
import { authApi } from "../services/api";
import {
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner
} from "../components/common/StateViews";
import {
  formatShortDate,
  getApiErrorMessage,
  getInitials
} from "../utils/formatters";
import "./ProfilePage.css";

function ProfilePage() {
  const { onPatientUpdated } = useOutletContext();

  const [profile, setProfile] = useState({
    patientId: "",
    name: "",
    email: "",
    phone: "",
    createdAt: ""
  });
  const [draft, setDraft] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await authApi.getProfile();
      const loaded = response.data.patient;
      setProfile(loaded);
      setDraft({
        name: loaded.name || "",
        email: loaded.email || "",
        phone: loaded.phone || ""
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your profile."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .getProfile()
      .then((response) => {
        if (!active) return;
        const loaded = response.data.patient;
        setProfile(loaded);
        setDraft({
          name: loaded.name || "",
          email: loaded.email || "",
          phone: loaded.phone || ""
        });
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load your profile."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setDraft({
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || ""
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await authApi.updateProfile({
        name: draft.name,
        email: draft.email,
        phone: draft.phone
      });

      const updated = response.data.patient;
      setProfile(updated);
      setDraft({
        name: updated.name || "",
        email: updated.email || "",
        phone: updated.phone || ""
      });
      if (onPatientUpdated) {
        onPatientUpdated(updated);
      }
      setEditing(false);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update your profile."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading your profile..." />;
  }

  return (
    <div className="cc-page">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your personal CareConnect patient account details."
        actions={
          !editing && (
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => {
                setMessage("");
                setError("");
                setEditing(true);
              }}
            >
              <Edit3 size={15} />
              Edit Profile
            </button>
          )
        }
      />

      <SuccessBanner message={message} />
      <ErrorBanner message={error} onRetry={fetchProfile} />

      <div className="cc-profile-layout">
        {/* Identity Card */}
        <div className="cc-card cc-profile-identity">
          <div className="cc-profile-avatar-lg">
            {getInitials(profile.name)}
          </div>
          <h2>{profile.name}</h2>
          <span className="cc-badge cc-badge-primary">
            {profile.patientId || "—"}
          </span>
          <p className="cc-profile-email">{profile.email}</p>

          <div className="cc-profile-meta-list">
            <div className="cc-profile-meta-item">
              <Phone size={15} />
              <span>{profile.phone || "Not provided"}</span>
            </div>
            <div className="cc-profile-meta-item">
              <CalendarCheck size={15} />
              <span>
                Registered{" "}
                {profile.createdAt
                  ? formatShortDate(profile.createdAt)
                  : "Not available"}
              </span>
            </div>
            <div className="cc-profile-meta-item">
              <ShieldCheck size={15} />
              <span>Verified Patient Account</span>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <form className="cc-card cc-card-padded cc-profile-form-card" onSubmit={handleSave}>
          <div className="cc-profile-form-head">
            <h3>Personal Information</h3>
            <p>
              {editing
                ? "Update your details below and save changes to MongoDB."
                : "Your registered CareConnect account information."}
            </p>
          </div>

          <div className="cc-profile-form-grid">
            <div className="cc-field">
              <label className="cc-label">Patient ID</label>
              <input
                type="text"
                className="cc-input"
                value={profile.patientId || ""}
                disabled
              />
            </div>

            <div className="cc-field">
              <label className="cc-label">Registration Date</label>
              <input
                type="text"
                className="cc-input"
                value={
                  profile.createdAt
                    ? formatShortDate(profile.createdAt)
                    : "Not available"
                }
                disabled
              />
            </div>

            <div className="cc-field cc-field-span">
              <label className="cc-label" htmlFor="profile-name">
                Full Name <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <UserRound size={16} />
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  className="cc-input cc-input-with-icon"
                  value={editing ? draft.name : profile.name || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="profile-email">
                Email Address <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <Mail size={16} />
                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  className="cc-input cc-input-with-icon"
                  value={editing ? draft.email : profile.email || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="profile-phone">
                Phone Number <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <Phone size={16} />
                <input
                  id="profile-phone"
                  type="tel"
                  name="phone"
                  className="cc-input cc-input-with-icon"
                  value={editing ? draft.phone : profile.phone || ""}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                  pattern="[+]?[0-9]{10,15}"
                />
              </div>
            </div>
          </div>

          {editing && (
            <div className="cc-profile-form-actions">
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={15} />
                Cancel
              </button>
              <button
                type="submit"
                className="cc-btn cc-btn-primary"
                disabled={saving}
              >
                <Save size={15} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
