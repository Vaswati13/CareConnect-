
import { useEffect, useState } from "react";
import {
  Settings,
  CalendarDays,
  Clock,
  ShieldCheck,
  Save,
  RefreshCw,
  Plus,
  Trash2
} from "lucide-react";

import { doctorAuthApi } from "../../services/api";
import "./DoctorSettings.css";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function DoctorSettings() {
  const [settings, setSettings] = useState({
    isAvailable: false,
    availableDays: [],
    timeSlots: []
  });

  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await doctorAuthApi.getProfile();
      const doctor = response.data.doctor;

      setSettings({
        isAvailable: doctor.isAvailable ?? false,
        availableDays: doctor.availableDays || [],
        timeSlots: doctor.timeSlots || []
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load settings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const toggleDay = (day) => {
    setSettings((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((item) => item !== day)
        : [...prev.availableDays, day]
    }));
  };

  const addTimeSlot = () => {
    const slot = newTimeSlot.trim();

    if (!slot) return;

    if (settings.timeSlots.includes(slot)) {
      setError("This time slot already exists.");
      return;
    }

    setSettings((prev) => ({
      ...prev,
      timeSlots: [...prev.timeSlots, slot]
    }));

    setNewTimeSlot("");
    setError("");
    setSuccess("");
  };

  const removeTimeSlot = (slot) => {
    setSettings((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.filter(
        (item) => item !== slot
      )
    }));

    setSuccess("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await doctorAuthApi.updateSettings(settings);

      const doctor = response.data.doctor;

      setSettings({
        isAvailable: doctor.isAvailable,
        availableDays: doctor.availableDays || [],
        timeSlots: doctor.timeSlots || []
      });

      setSuccess("Settings saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="doctor-settings-loading">
        <RefreshCw size={25} className="doctor-settings-spinner" />
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="doctor-settings-page">

      <div className="doctor-settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your availability and working schedule.</p>
        </div>

        <div className="doctor-settings-header-icon">
          <Settings size={25} />
        </div>
      </div>

      {error && (
        <div className="doctor-settings-error">
          {error}
        </div>
      )}

      {success && (
        <div className="doctor-settings-success">
          {success}
        </div>
      )}

      <div className="doctor-settings-card">

        <div className="doctor-settings-section-title">
          <div className="doctor-settings-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h3>Availability Status</h3>
            <p>Control whether patients can see you as available.</p>
          </div>
        </div>

        <div className="doctor-settings-availability">
          <div>
            <strong>
              {settings.isAvailable ? "Available" : "Unavailable"}
            </strong>
            <p>
              {settings.isAvailable
                ? "Your availability is currently enabled."
                : "Your availability is currently disabled."}
            </p>
          </div>

          <label className="doctor-settings-switch">
            <input
              type="checkbox"
              checked={settings.isAvailable}
              onChange={(e) => {
                setSettings((prev) => ({
                  ...prev,
                  isAvailable: e.target.checked
                }));
                setSuccess("");
              }}
            />
            <span className="doctor-settings-slider" />
          </label>
        </div>

        <div className="doctor-settings-divider" />

        <div className="doctor-settings-section-title">
          <div className="doctor-settings-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3>Working Days</h3>
            <p>Select the days you are available for appointments.</p>
          </div>
        </div>

        <div className="doctor-settings-days">
          {WEEKDAYS.map((day) => (
            <label
              key={day}
              className={`doctor-settings-day ${
                settings.availableDays.includes(day)
                  ? "selected"
                  : ""
              }`}
            >
              <input
                type="checkbox"
                checked={settings.availableDays.includes(day)}
                onChange={() => {
                  toggleDay(day);
                  setSuccess("");
                }}
              />
              {day}
            </label>
          ))}
        </div>

        <div className="doctor-settings-divider" />

        <div className="doctor-settings-section-title">
          <div className="doctor-settings-icon">
            <Clock size={21} />
          </div>

          <div>
            <h3>Appointment Time Slots</h3>
            <p>Manage the time slots registered for your appointments.</p>
          </div>
        </div>

        <div className="doctor-settings-add-slot">
          <input
            type="text"
            placeholder="Example: 10:00 AM - 11:00 AM"
            value={newTimeSlot}
            onChange={(e) => setNewTimeSlot(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTimeSlot();
              }
            }}
          />

          <button type="button" onClick={addTimeSlot}>
            <Plus size={17} />
            Add Slot
          </button>
        </div>

        <div className="doctor-settings-slots">
          {settings.timeSlots.length > 0 ? (
            settings.timeSlots.map((slot) => (
              <div className="doctor-settings-slot" key={slot}>
                <span>
                  <Clock size={15} />
                  {slot}
                </span>

                <button
                  type="button"
                  title="Remove time slot"
                  onClick={() => removeTimeSlot(slot)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          ) : (
            <p className="doctor-settings-empty">
              No time slots added yet.
            </p>
          )}
        </div>

        <div className="doctor-settings-actions">
          <button
            className="doctor-settings-save-btn"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default DoctorSettings;
