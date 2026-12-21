import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Droplet,
  HeartPulse,
  PlusCircle,
  Scale,
  Thermometer,
  TrendingUp
} from "lucide-react";
import { healthTrackingApi } from "../services/api";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner
} from "../components/common/StateViews";
import { formatDateTime, formatShortDate, getApiErrorMessage } from "../utils/formatters";
import "./HealthTrackingPage.css";

function getInitialDateTimeLocal() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
}

function createInitialForm() {
  return {
    weight: "",
    systolicBP: "",
    diastolicBP: "",
    heartRate: "",
    bloodSugar: "",
    temperature: "",
    recordedAt: getInitialDateTimeLocal(),
    notes: ""
  };
}

const CHART_METRICS = [
  { key: "bloodPressure", label: "Blood Pressure (mmHg)" },
  { key: "heartRate", label: "Heart Rate (BPM)" },
  { key: "weight", label: "Weight (kg)" },
  { key: "bloodSugar", label: "Blood Sugar (mg/dL)" }
];

function VitalsTrendChart({ entries }) {
  const [metric, setMetric] = useState("bloodPressure");

  const chartPoints = useMemo(() => {
    const chrono = [...entries].reverse().slice(-12);
    return chrono
      .map((entry) => {
        if (metric === "bloodPressure") {
          if (entry.systolicBP == null && entry.diastolicBP == null) return null;
          return {
            date: formatShortDate(entry.recordedAt),
            primary: entry.systolicBP ?? entry.diastolicBP,
            secondary: entry.diastolicBP ?? null
          };
        }
        const val = entry[metric];
        if (val == null) return null;
        return {
          date: formatShortDate(entry.recordedAt),
          primary: val,
          secondary: null
        };
      })
      .filter(Boolean);
  }, [entries, metric]);

  const width = 680;
  const height = 210;
  const padX = 42;
  const padY = 24;

  const { primaryPath, secondaryPath, dots, yMin, yMax } = useMemo(() => {
    if (chartPoints.length === 0) {
      return { primaryPath: "", secondaryPath: "", dots: [], yMin: 0, yMax: 100 };
    }
    const vals = chartPoints.flatMap((p) =>
      p.secondary != null ? [p.primary, p.secondary] : [p.primary]
    );
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const min = Math.floor(rawMin - Math.max(5, (rawMax - rawMin) * 0.15));
    const max = Math.ceil(rawMax + Math.max(5, (rawMax - rawMin) * 0.15));
    const span = Math.max(1, max - min);

    const plotW = width - padX * 2;
    const plotH = height - padY * 2;

    const coords = chartPoints.map((pt, idx) => {
      const x =
        chartPoints.length === 1
          ? width / 2
          : padX + (idx / (chartPoints.length - 1)) * plotW;
      const y1 = padY + plotH - ((pt.primary - min) / span) * plotH;
      const y2 =
        pt.secondary != null
          ? padY + plotH - ((pt.secondary - min) / span) * plotH
          : null;
      return { ...pt, x, y1, y2 };
    });

    const pPath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y1}`)
      .join(" ");
    const secCoords = coords.filter((c) => c.y2 != null);
    const sPath =
      secCoords.length > 0
        ? secCoords
            .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y2}`)
            .join(" ")
        : "";

    return { primaryPath: pPath, secondaryPath: sPath, dots: coords, yMin: min, yMax: max };
  }, [chartPoints]);

  return (
    <section className="cc-card cc-card-padded">
      <div className="cc-section-header">
        <div>
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <TrendingUp size={18} style={{ color: "var(--violet-electric)" }} />
            Vitals Trend Chart
          </h2>
          <p>Plotted directly from your saved MongoDB health tracking records.</p>
        </div>
        <div className="cc-pill-group">
          {CHART_METRICS.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`cc-pill ${metric === item.key ? "active" : ""}`}
              onClick={() => setMetric(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {chartPoints.length === 0 ? (
        <div className="cc-assess-placeholder">
          <Activity size={18} />
          <span>No measurements recorded for this metric yet.</span>
        </div>
      ) : (
        <div className="cc-chart-wrap">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="cc-vitals-svg"
            role="img"
            aria-label="Health tracking trend chart"
          >
            <defs>
              <linearGradient id="ccLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((frac) => {
              const y = padY + frac * (height - padY * 2);
              const label = Math.round(yMax - frac * (yMax - yMin));
              return (
                <g key={frac}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#E5E3F5"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padX - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#7B879E"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {primaryPath && (
              <path
                d={primaryPath}
                fill="none"
                stroke="url(#ccLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cc-chart-line"
              />
            )}

            {secondaryPath && (
              <path
                d={secondaryPath}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
            )}

            {dots.map((d, idx) => (
              <g key={`${d.date}-${idx}`}>
                <circle
                  cx={d.x}
                  cy={d.y1}
                  r="5"
                  fill="#7C3AED"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={d.x}
                  y={d.y1 - 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="#0F172A"
                >
                  {d.secondary != null ? `${d.primary}/${d.secondary}` : d.primary}
                </text>
                {d.y2 != null && (
                  <circle
                    cx={d.x}
                    cy={d.y2}
                    r="4.5"
                    fill="#06B6D4"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={d.x}
                  y={height - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#7B879E"
                >
                  {d.date}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </section>
  );
}

function HealthTrackingPage() {
  const [entries, setEntries] = useState([]);
  const [formData, setFormData] = useState(() => createInitialForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    try {
      setError("");
      const response = await healthTrackingApi.getHealthHistory();
      setEntries(response.data.entries || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load health tracking history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    healthTrackingApi
      .getHealthHistory()
      .then((response) => {
        if (active) setEntries(response.data.entries || []);
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load health tracking history."));
        }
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        recordedAt: new Date(formData.recordedAt).toISOString(),
        notes: formData.notes
      };
      if (formData.weight !== "") payload.weight = Number(formData.weight);
      if (formData.systolicBP !== "") payload.systolicBP = Number(formData.systolicBP);
      if (formData.diastolicBP !== "") payload.diastolicBP = Number(formData.diastolicBP);
      if (formData.heartRate !== "") payload.heartRate = Number(formData.heartRate);
      if (formData.bloodSugar !== "") payload.bloodSugar = Number(formData.bloodSugar);
      if (formData.temperature !== "") payload.temperature = Number(formData.temperature);

      const response = await healthTrackingApi.addHealthEntry(payload);
      setMessage(response.data.message || "Health entry saved successfully.");
      setFormData(createInitialForm());
      await fetchHistory();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save health entry."));
    } finally {
      setSaving(false);
    }
  };

  const latest = entries[0] || null;

  return (
    <div className="cc-page">
      <PageHeader
        title="Health Tracking"
        subtitle="Record daily vitals and visualize trends from your saved MongoDB measurements."
      />

      <SuccessBanner message={message} />
      <ErrorBanner message={error} onRetry={fetchHistory} />

      {latest && (
        <div className="cc-vitals-summary">
          <div className="cc-card cc-vital-tile">
            <div className="cc-vital-icon violet">
              <Scale size={18} />
            </div>
            <div>
              <span>Latest Weight</span>
              <strong>{latest.weight != null ? `${latest.weight} kg` : "—"}</strong>
            </div>
          </div>

          <div className="cc-card cc-vital-tile">
            <div className="cc-vital-icon blue">
              <Activity size={18} />
            </div>
            <div>
              <span>Blood Pressure</span>
              <strong>
                {latest.systolicBP != null && latest.diastolicBP != null
                  ? `${latest.systolicBP}/${latest.diastolicBP} mmHg`
                  : "—"}
              </strong>
            </div>
          </div>

          <div className="cc-card cc-vital-tile">
            <div className="cc-vital-icon rose">
              <HeartPulse size={18} />
            </div>
            <div>
              <span>Heart Rate</span>
              <strong>{latest.heartRate != null ? `${latest.heartRate} BPM` : "—"}</strong>
            </div>
          </div>

          <div className="cc-card cc-vital-tile">
            <div className="cc-vital-icon amber">
              <Droplet size={18} />
            </div>
            <div>
              <span>Blood Sugar</span>
              <strong>
                {latest.bloodSugar != null ? `${latest.bloodSugar} mg/dL` : "—"}
              </strong>
            </div>
          </div>

          <div className="cc-card cc-vital-tile">
            <div className="cc-vital-icon green">
              <Thermometer size={18} />
            </div>
            <div>
              <span>Temperature</span>
              <strong>
                {latest.temperature != null ? `${latest.temperature} °C` : "—"}
              </strong>
            </div>
          </div>
        </div>
      )}

      {!loading && entries.length > 0 && <VitalsTrendChart entries={entries} />}

      <form className="cc-card cc-card-padded" onSubmit={handleSubmit}>
        <div className="cc-section-header">
          <div>
            <h2>Add Health Measurement</h2>
            <p>Enter the measurements you recorded today.</p>
          </div>
        </div>

        <div className="cc-tracking-grid">
          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-weight">
              Weight (kg)
            </label>
            <input
              id="ht-weight"
              type="number"
              name="weight"
              className="cc-input"
              min="0"
              step="0.1"
              value={formData.weight}
              onChange={handleChange}
              placeholder="e.g., 68.5"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-sys">
              Systolic BP (mmHg)
            </label>
            <input
              id="ht-sys"
              type="number"
              name="systolicBP"
              className="cc-input"
              min="0"
              value={formData.systolicBP}
              onChange={handleChange}
              placeholder="e.g., 120"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-dia">
              Diastolic BP (mmHg)
            </label>
            <input
              id="ht-dia"
              type="number"
              name="diastolicBP"
              className="cc-input"
              min="0"
              value={formData.diastolicBP}
              onChange={handleChange}
              placeholder="e.g., 80"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-hr">
              Heart Rate (BPM)
            </label>
            <input
              id="ht-hr"
              type="number"
              name="heartRate"
              className="cc-input"
              min="0"
              value={formData.heartRate}
              onChange={handleChange}
              placeholder="e.g., 72"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-sugar">
              Blood Sugar (mg/dL)
            </label>
            <input
              id="ht-sugar"
              type="number"
              name="bloodSugar"
              className="cc-input"
              min="0"
              step="0.1"
              value={formData.bloodSugar}
              onChange={handleChange}
              placeholder="e.g., 98"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-temp">
              Body Temperature (°C)
            </label>
            <input
              id="ht-temp"
              type="number"
              name="temperature"
              className="cc-input"
              min="0"
              step="0.1"
              value={formData.temperature}
              onChange={handleChange}
              placeholder="e.g., 36.8"
            />
          </div>

          <div className="cc-field">
            <label className="cc-label" htmlFor="ht-date">
              Measurement Date &amp; Time <span className="cc-required">*</span>
            </label>
            <input
              id="ht-date"
              type="datetime-local"
              name="recordedAt"
              className="cc-input"
              value={formData.recordedAt}
              onChange={handleChange}
              required
            />
          </div>

          <div className="cc-field cc-tracking-notes">
            <label className="cc-label" htmlFor="ht-notes">
              Additional Notes
            </label>
            <input
              id="ht-notes"
              type="text"
              name="notes"
              className="cc-input"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Optional context (e.g., fasting, after walk)"
            />
          </div>
        </div>

        <div className="cc-tracking-actions">
          <button
            type="submit"
            className="cc-btn cc-btn-primary"
            disabled={saving}
          >
            <PlusCircle size={16} />
            {saving ? "Saving..." : "Save Health Entry"}
          </button>
        </div>
      </form>

      <div className="cc-card cc-card-padded">
        <div className="cc-section-header">
          <div>
            <h2>Measurement History</h2>
            <p>Chronological log of all saved vitals entries.</p>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading measurement history..." />
        ) : entries.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No health entries recorded yet"
            description="Log your first health measurement above to track changes and view charts."
          />
        ) : (
          <div className="cc-table-wrap">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Recorded At</th>
                  <th>Weight</th>
                  <th>Blood Pressure</th>
                  <th>Heart Rate</th>
                  <th>Blood Sugar</th>
                  <th>Temperature</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry._id}>
                    <td className="cc-table-primary">
                      {formatDateTime(entry.recordedAt)}
                    </td>
                    <td>{entry.weight != null ? `${entry.weight} kg` : "—"}</td>
                    <td>
                      {entry.systolicBP != null || entry.diastolicBP != null
                        ? `${entry.systolicBP ?? "—"}/${entry.diastolicBP ?? "—"} mmHg`
                        : "—"}
                    </td>
                    <td>{entry.heartRate != null ? `${entry.heartRate} BPM` : "—"}</td>
                    <td>
                      {entry.bloodSugar != null ? `${entry.bloodSugar} mg/dL` : "—"}
                    </td>
                    <td>
                      {entry.temperature != null ? `${entry.temperature} °C` : "—"}
                    </td>
                    <td>{entry.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default HealthTrackingPage;
