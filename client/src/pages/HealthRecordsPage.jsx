import { useCallback, useEffect, useState } from "react";
import {
  Droplets,
  FileHeart,
  Pill,
  Plus,
  Save,
  ShieldAlert,
  Stethoscope,
  X
} from "lucide-react";
import { healthRecordsApi } from "../services/api";
import {
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner
} from "../components/common/StateViews";
import { formatDateTime, getApiErrorMessage } from "../utils/formatters";
import "./HealthRecordsPage.css";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const emptyRecord = {
  bloodGroup: "",
  allergies: [],
  conditions: [],
  medications: [],
  surgeries: [],
  familyHistory: "",
  additionalNotes: ""
};

function TagListEditor({ label, icon: Icon, items, placeholder, onAdd, onRemove }) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!items.some((item) => item.name.toLowerCase() === trimmed.toLowerCase())) {
      onAdd(trimmed);
    }
    setDraft("");
  };

  return (
    <div className="cc-hr-list-card">
      <div className="cc-hr-list-head">
        <span className="cc-hr-list-title">
          <Icon size={16} />
          {label}
        </span>
        <span className="cc-badge cc-badge-neutral">{items.length}</span>
      </div>

      <div className="cc-hr-add-row">
        <input
          type="text"
          className="cc-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="cc-btn cc-btn-soft cc-btn-sm"
          onClick={handleAdd}
        >
          <Plus size={15} />
          Add
        </button>
      </div>

      {items.length === 0 ? (
        <p className="cc-hr-empty-note">No entries added yet.</p>
      ) : (
        <div className="cc-hr-tags">
          {items.map((item, idx) => (
            <span className="cc-hr-tag" key={`${item.name}-${idx}`}>
              <span>{item.name}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label={`Remove ${item.name}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function HealthRecordsPage() {
  const [record, setRecord] = useState(emptyRecord);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRecord = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await healthRecordsApi.getHealthRecord();
      setRecord(response.data.record || emptyRecord);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load health records."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    healthRecordsApi
      .getHealthRecord()
      .then((response) => {
        if (active) setRecord(response.data.record || emptyRecord);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load health records."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await healthRecordsApi.updateHealthRecord({
        bloodGroup: record.bloodGroup || "",
        allergies: record.allergies || [],
        conditions: record.conditions || [],
        medications: record.medications || [],
        surgeries: record.surgeries || [],
        familyHistory: record.familyHistory || "",
        additionalNotes: record.additionalNotes || ""
      });

      setRecord(response.data.record || record);
      setMessage("Health records saved successfully.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save health records."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading your health records..." />;
  }

  return (
    <div className="cc-page">
      <PageHeader
        title="Health Records"
        subtitle="Maintain an accurate record of your blood group, allergies, conditions, and medications."
        actions={
          record.updatedAt && (
            <span className="cc-badge cc-badge-neutral">
              Last updated {formatDateTime(record.updatedAt)}
            </span>
          )
        }
      />

      <SuccessBanner message={message} />
      <ErrorBanner message={error} onRetry={fetchRecord} />

      <form onSubmit={handleSave} className="cc-hr-form">
        {/* Blood Group Summary Card */}
        <div className="cc-card cc-card-padded cc-hr-blood-card">
          <div className="cc-hr-blood-info">
            <div className="cc-hr-blood-icon">
              <Droplets size={20} />
            </div>
            <div>
              <h3>Blood Group</h3>
              <p>Select your verified blood type for emergency and clinical reference.</p>
            </div>
          </div>

          <div className="cc-hr-blood-pills">
            {BLOOD_GROUPS.map((group) => (
              <button
                type="button"
                key={group}
                className={`cc-hr-blood-btn ${
                  record.bloodGroup === group ? "active" : ""
                }`}
                onClick={() =>
                  setRecord((prev) => ({
                    ...prev,
                    bloodGroup: prev.bloodGroup === group ? "" : group
                  }))
                }
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Structured Clinical Lists */}
        <div className="cc-hr-grid">
          <TagListEditor
            label="Allergies"
            icon={ShieldAlert}
            items={record.allergies || []}
            placeholder="e.g., Penicillin, Dust, Peanuts"
            onAdd={(name) =>
              setRecord((prev) => ({
                ...prev,
                allergies: [...(prev.allergies || []), { name, reaction: "" }]
              }))
            }
            onRemove={(idx) =>
              setRecord((prev) => ({
                ...prev,
                allergies: (prev.allergies || []).filter((_, i) => i !== idx)
              }))
            }
          />

          <TagListEditor
            label="Existing Health Conditions"
            icon={Stethoscope}
            items={record.conditions || []}
            placeholder="e.g., Asthma, Hypertension"
            onAdd={(name) =>
              setRecord((prev) => ({
                ...prev,
                conditions: [...(prev.conditions || []), { name }]
              }))
            }
            onRemove={(idx) =>
              setRecord((prev) => ({
                ...prev,
                conditions: (prev.conditions || []).filter((_, i) => i !== idx)
              }))
            }
          />

          <TagListEditor
            label="Current Medications"
            icon={Pill}
            items={record.medications || []}
            placeholder="e.g., Metformin 500mg"
            onAdd={(name) =>
              setRecord((prev) => ({
                ...prev,
                medications: [...(prev.medications || []), { name, dosage: "" }]
              }))
            }
            onRemove={(idx) =>
              setRecord((prev) => ({
                ...prev,
                medications: (prev.medications || []).filter((_, i) => i !== idx)
              }))
            }
          />

          <TagListEditor
            label="Previous Surgeries"
            icon={FileHeart}
            items={record.surgeries || []}
            placeholder="e.g., Appendectomy"
            onAdd={(name) =>
              setRecord((prev) => ({
                ...prev,
                surgeries: [...(prev.surgeries || []), { name }]
              }))
            }
            onRemove={(idx) =>
              setRecord((prev) => ({
                ...prev,
                surgeries: (prev.surgeries || []).filter((_, i) => i !== idx)
              }))
            }
          />
        </div>

        {/* History & Notes */}
        <div className="cc-card cc-card-padded cc-hr-notes-card">
          <div className="cc-hr-notes-grid">
            <div className="cc-field">
              <label className="cc-label" htmlFor="hr-family">
                Family Medical History
              </label>
              <textarea
                id="hr-family"
                name="familyHistory"
                className="cc-textarea"
                value={record.familyHistory || ""}
                onChange={(e) =>
                  setRecord((prev) => ({ ...prev, familyHistory: e.target.value }))
                }
                placeholder="Document any hereditary or family medical history..."
              />
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="hr-notes">
                Additional Clinical Notes
              </label>
              <textarea
                id="hr-notes"
                name="additionalNotes"
                className="cc-textarea"
                value={record.additionalNotes || ""}
                onChange={(e) =>
                  setRecord((prev) => ({ ...prev, additionalNotes: e.target.value }))
                }
                placeholder="Any additional health details for your care team..."
              />
            </div>
          </div>

          <div className="cc-hr-actions">
            <button
              type="submit"
              className="cc-btn cc-btn-primary"
              disabled={saving}
            >
              <Save size={15} />
              {saving ? "Saving..." : "Save Health Records"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default HealthRecordsPage;
