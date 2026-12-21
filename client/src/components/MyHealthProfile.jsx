
import { useEffect, useState } from "react";
import axios from "axios";
import "./MyHealthProfile.css";

function MyHealthProfile() {
  const API = "http://localhost:5000/api/patients/profile";

  const [profile, setProfile] = useState({
    patientId: "",
    name: "",
    email: "",
    phone: "",
    createdAt: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  // Fetch profile from MongoDB through backend
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API, {
        headers: getHeaders()
      });

      setProfile(response.data.patient);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Update profile in MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await axios.put(
        API,
        {
          name: profile.name,
          email: profile.email,
          phone: profile.phone
        },
        {
          headers: getHeaders()
        }
      );

      setProfile(response.data.patient);
      setEditing(false);
      setMessage("Your profile has been updated successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="health-profile-page">Loading profile...</div>;
  }

  return (
    <div className="health-profile-page">

      <div className="health-profile-header">
        <div>
          <h2>My Health Profile</h2>
          <p>Manage your personal information.</p>
        </div>

        {!editing && (
          <button
            className="profile-edit-btn"
            onClick={() => {
              setMessage("");
              setError("");
              setEditing(true);
            }}
          >
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="profile-success">{message}</div>
      )}

      {error && (
        <div className="profile-error">{error}</div>
      )}

      <form onSubmit={handleSave}>

        <div className="profile-card">

          <div className="profile-card-heading">
            <h3>Personal Information</h3>
            <p>Your registered CareConnect account details</p>
          </div>

          <div className="profile-grid">

            <div className="profile-field">
              <label>Patient ID</label>
              <input
                type="text"
                value={profile.patientId || ""}
                disabled
              />
            </div>

            <div className="profile-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={profile.name || ""}
                onChange={handleChange}
                disabled={!editing}
                required
                minLength={2}
              />
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={profile.email || ""}
                onChange={handleChange}
                disabled={!editing}
                required
              />
            </div>

            <div className="profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={profile.phone || ""}
                onChange={handleChange}
                disabled={!editing}
                required
                pattern="[+]?[0-9]{10,15}"
              />
            </div>

            <div className="profile-field">
              <label>Registration Date</label>
              <input
                type="text"
                value={
                  profile.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString("en-IN")
                    : "Not available"
                }
                disabled
              />
            </div>

          </div>

          {editing && (
            <div className="profile-actions">

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() => {
                  setEditing(false);
                  fetchProfile();
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

            </div>
          )}

        </div>

      </form>

    </div>
  );
}

export default MyHealthProfile;
