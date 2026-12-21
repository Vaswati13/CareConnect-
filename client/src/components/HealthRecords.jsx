import { useEffect, useState } from "react";
import axios from "axios";
import "./HealthRecords.css";

function HealthRecords() {
  const [record, setRecord] = useState({
    bloodGroup: "",
    allergies: [],
    conditions: [],
    medications: [],
    surgeries: [],
    familyHistory: "",
    additionalNotes: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API = "http://localhost:5000/api/health-records";

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(API, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setRecord(response.data.record);
      } catch (err) {
        setError("Unable to load health records.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, []);

  const handleChange = (e) => {
    setRecord({
      ...record,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await axios.put(API, record, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setRecord(response.data.record);
      setMessage("Health records saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save health records."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading health records...</p>;

  return (
    <div className="health-records">
      <h2>My Health Records</h2>
      <p>Manage your personal medical history.</p>

      {message && <p className="health-success">{message}</p>}
      {error && <p className="health-error">{error}</p>}

      <form onSubmit={handleSave}>
        <div className="health-form-grid">

          <div className="health-field">
            <label>Blood Group</label>
            <select
              name="bloodGroup"
              value={record.bloodGroup || ""}
              onChange={handleChange}
            >
              <option value="">Select Blood Group</option>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="health-field">
            <label>Allergies</label>
            <textarea
              value={record.allergies.map((item) => item.name).join(", ")}
              onChange={(e) =>
                setRecord({
                  ...record,
                  allergies: e.target.value
                    .split(",")
                    .map((name) => ({ name: name.trim(), reaction: "" }))
                    .filter((item) => item.name)
                })
              }
              placeholder="Example: Dust, Pollen"
            />
          </div>

          <div className="health-field">
            <label>Existing Health Conditions</label>
            <textarea
              value={record.conditions.map((item) => item.name).join(", ")}
              onChange={(e) =>
                setRecord({
                  ...record,
                  conditions: e.target.value
                    .split(",")
                    .map((name) => ({ name: name.trim() }))
                    .filter((item) => item.name)
                })
              }
              placeholder="Enter conditions separated by commas"
            />
          </div>

          <div className="health-field">
            <label>Current Medications</label>
            <textarea
              value={record.medications.map((item) => item.name).join(", ")}
              onChange={(e) =>
                setRecord({
                  ...record,
                  medications: e.target.value
                    .split(",")
                    .map((name) => ({ name: name.trim(), dosage: "" }))
                    .filter((item) => item.name)
                })
              }
              placeholder="Enter medication names"
            />
          </div>

          <div className="health-field">
            <label>Previous Surgeries</label>
            <textarea
              value={record.surgeries.map((item) => item.name).join(", ")}
              onChange={(e) =>
                setRecord({
                  ...record,
                  surgeries: e.target.value
                    .split(",")
                    .map((name) => ({ name: name.trim() }))
                    .filter((item) => item.name)
                })
              }
              placeholder="Enter previous surgeries"
            />
          </div>

          <div className="health-field">
            <label>Family Medical History</label>
            <textarea
              name="familyHistory"
              value={record.familyHistory || ""}
              onChange={handleChange}
              placeholder="Enter family medical history"
            />
          </div>

          <div className="health-field full-width">
            <label>Additional Notes</label>
            <textarea
              name="additionalNotes"
              value={record.additionalNotes || ""}
              onChange={handleChange}
              placeholder="Any additional health information"
            />
          </div>

        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Health Records"}
        </button>
      </form>
    </div>
  );
}

export default HealthRecords;