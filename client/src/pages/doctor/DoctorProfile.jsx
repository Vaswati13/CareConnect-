
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Building2,
  Stethoscope,
  CalendarDays,
  Clock,
  ShieldCheck,
  Pencil,
  Save,
  X,
  RefreshCw
} from "lucide-react";

import { doctorAuthApi } from "../../services/api";
import "./DoctorProfile.css";

function DoctorProfile() {
  const [doctor, setDoctor] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: ""
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await doctorAuthApi.getProfile();
      const data = response.data.doctor;

      setDoctor(data);
      setFormData({
        name: data.name || "",
        email: data.email || ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load doctor profile."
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

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCancel = () => {
    setFormData({
      name: doctor.name || "",
      email: doctor.email || ""
    });

    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await doctorAuthApi.updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim()
      });

      const updatedDoctor = response.data.doctor;

      setDoctor(updatedDoctor);
      localStorage.setItem("doctorUser", JSON.stringify(updatedDoctor));
      window.dispatchEvent(new Event("doctorUserUpdated"));
      setFormData({
        name: updatedDoctor.name || "",
        email: updatedDoctor.email || ""
      });

      setIsEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="doctor-profile-loading">
        <RefreshCw size={25} className="doctor-profile-spinner" />
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="doctor-profile-page">
        <div className="doctor-profile-error">
          {error || "Doctor profile not found."}
        </div>

        <button
          className="doctor-profile-retry"
          onClick={fetchProfile}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="doctor-profile-page">

      <div className="doctor-profile-header">
        <div>
          <h1>My Profile</h1>
          <p>View and manage your professional information.</p>
        </div>

        {!isEditing && (
          <button
            className="doctor-profile-edit-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setIsEditing(true);
            }}
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div className="doctor-profile-error">
          {error}
        </div>
      )}

      {success && (
        <div className="doctor-profile-success">
          {success}
        </div>
      )}

      <div className="doctor-profile-card">

        <div className="doctor-profile-card-header">
          <div className="doctor-profile-avatar">
            <UserRound size={35} />
          </div>

          <div>
            <h2>{doctor.name}</h2>
            <p>{doctor.specialization}</p>

            <span
              className={`doctor-profile-status ${
                doctor.isActive ? "active" : "inactive"
              }`}
            >
              {doctor.isActive ? "Active Account" : "Inactive Account"}
            </span>
          </div>
        </div>

        <div className="doctor-profile-divider" />

        <form onSubmit={handleSave}>
          <div className="doctor-profile-section-heading">
            <h3>Personal Information</h3>
            <p>Your basic account details</p>
          </div>

          <div className="doctor-profile-grid">

            <div className="doctor-profile-field">
              <label>
                <UserRound size={15} />
                Doctor ID
              </label>
              <input
                value={doctor.doctorId || ""}
                readOnly
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <UserRound size={15} />
                Full Name
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                readOnly={!isEditing}
                required
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <Mail size={15} />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={!isEditing}
                required
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <Building2 size={15} />
                Hospital
              </label>
              <input
                value={doctor.hospital || ""}
                readOnly
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <Building2 size={15} />
                Department
              </label>
              <input
                value={doctor.department || ""}
                readOnly
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <Stethoscope size={15} />
                Specialization
              </label>
              <input
                value={doctor.specialization || ""}
                readOnly
              />
            </div>

          </div>

          <div className="doctor-profile-divider" />

          <div className="doctor-profile-section-heading">
            <h3>Availability Information</h3>
            <p>Your registered working schedule</p>
          </div>

          <div className="doctor-profile-grid">

            <div className="doctor-profile-field">
              <label>
                <CalendarDays size={15} />
                Available Days
              </label>
              <input
                value={
                  doctor.availableDays?.length
                    ? doctor.availableDays.join(", ")
                    : "Not specified"
                }
                readOnly
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <Clock size={15} />
                Time Slots
              </label>
              <input
                value={
                  doctor.timeSlots?.length
                    ? doctor.timeSlots.join(", ")
                    : "Not specified"
                }
                readOnly
              />
            </div>

            <div className="doctor-profile-field">
              <label>
                <ShieldCheck size={15} />
                Availability Status
              </label>
              <input
                value={doctor.isAvailable ? "Available" : "Unavailable"}
                readOnly
              />
            </div>

          </div>

          {isEditing && (
            <div className="doctor-profile-actions">
              <button
                type="button"
                className="doctor-profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="doctor-profile-save-btn"
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

        </form>
      </div>
    </div>
  );
}

export default DoctorProfile;
