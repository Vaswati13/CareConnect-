
import { useEffect, useState } from "react";
import axios from "axios";
import "./HealthTracking.css";

function HealthTracking() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    weight: "",
    systolicBP: "",
    diastolicBP: "",
    heartRate: "",
    bloodSugar: "",
    temperature: "",
    recordedAt: new Date().toISOString().slice(0, 16),
    notes: ""
  });

  const API = "http://localhost:5000/api/health-tracking";

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API}/history`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setEntries(response.data.entries);
    } catch (err) {
      setError("Unable to load health history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const data = {
        ...formData,
        recordedAt: new Date(formData.recordedAt).toISOString()
      };

      const response = await axios.post(
        `${API}/add`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message);

      setFormData({
        weight: "",
        systolicBP: "",
        diastolicBP: "",
        heartRate: "",
        bloodSugar: "",
        temperature: "",
        recordedAt: new Date().toISOString().slice(0, 16),
        notes: ""
      });

      await fetchHistory();

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save health entry."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="health-tracking">
      <h2>Health Tracking</h2>
      <p>Track and manage your daily health measurements.</p>

      {message && <div className="tracking-success">{message}</div>}
      {error && <div className="tracking-error">{error}</div>}

      <div className="tracking-form-card">
        <h3>Add Health Measurements</h3>

        <form onSubmit={handleSubmit}>
          <div className="tracking-grid">

            <div className="tracking-field">
              <label>Weight (kg)</label>
              <input
                type="number"
                name="weight"
                min="0"
                step="0.1"
                value={formData.weight}
                onChange={handleChange}
                placeholder="Enter weight"
              />
            </div>

            <div className="tracking-field">
              <label>Systolic BP (mmHg)</label>
              <input
                type="number"
                name="systolicBP"
                min="0"
                value={formData.systolicBP}
                onChange={handleChange}
                placeholder="Example: 120"
              />
            </div>

            <div className="tracking-field">
              <label>Diastolic BP (mmHg)</label>
              <input
                type="number"
                name="diastolicBP"
                min="0"
                value={formData.diastolicBP}
                onChange={handleChange}
                placeholder="Example: 80"
              />
            </div>

            <div className="tracking-field">
              <label>Heart Rate (BPM)</label>
              <input
                type="number"
                name="heartRate"
                min="0"
                value={formData.heartRate}
                onChange={handleChange}
                placeholder="Enter heart rate"
              />
            </div>

            <div className="tracking-field">
              <label>Blood Sugar (mg/dL)</label>
              <input
                type="number"
                name="bloodSugar"
                min="0"
                step="0.1"
                value={formData.bloodSugar}
                onChange={handleChange}
                placeholder="Enter blood sugar"
              />
            </div>

            <div className="tracking-field">
              <label>Body Temperature (°C)</label>
              <input
                type="number"
                name="temperature"
                min="0"
                step="0.1"
                value={formData.temperature}
                onChange={handleChange}
                placeholder="Enter temperature"
              />
            </div>

            <div className="tracking-field">
              <label>Measurement Date & Time</label>
              <input
                type="datetime-local"
                name="recordedAt"
                value={formData.recordedAt}
                onChange={handleChange}
                required
              />
            </div>

            <div className="tracking-field full-width">
              <label>Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Enter additional notes"
              />
            </div>

          </div>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Health Entry"}
          </button>
        </form>
      </div>

      <div className="tracking-history">
        <h3>Health History</h3>

        {loading ? (
          <p>Loading health history...</p>
        ) : entries.length === 0 ? (
          <p>No health records available yet.</p>
        ) : (
          <div className="tracking-history-list">
            {entries.map((entry) => (
              <div className="tracking-history-card" key={entry._id}>
                <h4>
                  {new Date(entry.recordedAt).toLocaleString("en-IN")}
                </h4>

                <div className="tracking-values">
                  <p>Weight: {entry.weight ?? "—"} kg</p>
                  <p>
                    Blood Pressure:{" "}
                    {entry.systolicBP ?? "—"}/
                    {entry.diastolicBP ?? "—"} mmHg
                  </p>
                  <p>Heart Rate: {entry.heartRate ?? "—"} BPM</p>
                  <p>Blood Sugar: {entry.bloodSugar ?? "—"} mg/dL</p>
                  <p>Temperature: {entry.temperature ?? "—"} °C</p>
                </div>

                {entry.notes && <p>Notes: {entry.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HealthTracking;
