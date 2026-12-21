
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, CalendarDays, RefreshCw, Eye, X, UserRound } from "lucide-react";
import { doctorAppointmentsApi } from "../../services/api";
import "./DoctorAppointments.css";

function DoctorAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const params = status === "All" ? {} : { status };
      const response = await doctorAppointmentsApi.getAppointments(params);

      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [status]);

  const filteredAppointments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return appointments.filter((item) => {
      const patient = item.patient || {};

      return (
        !term ||
        patient.name?.toLowerCase().includes(term) ||
        patient.patientId?.toLowerCase().includes(term) ||
        item.appointmentId?.toLowerCase().includes(term)
      );
    });
  }, [appointments, search]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="doctor-appointments-page">
      <div className="doctor-appointments-header">
        <div>
          <h1>Appointments</h1>
          <p>View and manage your assigned patient appointments.</p>
        </div>

        <button
          className="doctor-refresh-btn"
          onClick={fetchAppointments}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="doctor-appointment-stats">
        <div className="doctor-appointment-stat">
          <CalendarDays size={23} />
          <div>
            <span>Total Appointments</span>
            <h2>{appointments.length}</h2>
          </div>
        </div>

        <div className="doctor-appointment-stat">
          <CalendarDays size={23} />
          <div>
            <span>Pending</span>
            <h2>
              {appointments.filter((a) => a.status === "Pending").length}
            </h2>
          </div>
        </div>

        <div className="doctor-appointment-stat">
          <CalendarDays size={23} />
          <div>
            <span>Confirmed</span>
            <h2>
              {appointments.filter((a) => a.status === "Confirmed").length}
            </h2>
          </div>
        </div>
      </div>

      <div className="doctor-appointment-toolbar">
        <div className="doctor-appointment-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient name, ID or appointment ID..."
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="doctor-appointment-error">{error}</div>}

      {loading ? (
        <div className="doctor-appointment-empty">Loading appointments...</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="doctor-appointment-empty">
          <CalendarDays size={35} />
          <h3>No appointments found</h3>
          <p>Appointments assigned to you will appear here.</p>
        </div>
      ) : (
        <div className="doctor-appointment-table-wrap">
          <table className="doctor-appointment-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Date & Time</th>
                <th>Department</th>
                <th>Type</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.map((item) => (
                <tr key={item._id}>
                  <td>{item.appointmentId}</td>
                  <td>
                    <strong>{item.patient?.name || "Patient"}</strong>
                    <small>{item.patient?.patientId || "—"}</small>
                  </td>
                  <td>
                    {formatDate(item.appointmentDate)}
                    <small>{item.timeSlot}</small>
                  </td>
                  <td>{item.department}</td>
                  <td>{item.appointmentType}</td>
                  <td>
                    <span className={`doctor-status status-${item.status?.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="doctor-view-btn"
                      onClick={() => setSelected(item)}
                      title="View appointment"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="doctor-appointment-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="doctor-appointment-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-appointment-modal-header">
              <div>
                <h2>Appointment Details</h2>
                <p>{selected.appointmentId}</p>
              </div>
              <button onClick={() => setSelected(null)}>
                <X size={21} />
              </button>
            </div>

            <div className="doctor-appointment-details">
              <p><strong>Patient:</strong> {selected.patient?.name || "—"}</p>
              <p><strong>Patient ID:</strong> {selected.patient?.patientId || "—"}</p>
              <p><strong>Email:</strong> {selected.patient?.email || "—"}</p>
              <p><strong>Phone:</strong> {selected.patient?.phone || "—"}</p>
              <p><strong>Date:</strong> {formatDate(selected.appointmentDate)}</p>
              <p><strong>Time:</strong> {selected.timeSlot}</p>
              <p><strong>Hospital:</strong> {selected.hospital}</p>
              <p><strong>Department:</strong> {selected.department}</p>
              <p><strong>Appointment Type:</strong> {selected.appointmentType}</p>
              <p><strong>Status:</strong> {selected.status}</p>
              <p><strong>Reason:</strong> {selected.reason || "—"}</p>
              <p><strong>Medical History:</strong> {selected.previousMedicalHistory || "Not provided"}</p>
              <p><strong>Additional Notes:</strong> {selected.additionalNotes || "—"}</p>
              <p><strong>Symptoms:</strong> {selected.symptoms?.join(", ") || "—"}</p>
              <p><strong>Report:</strong> {selected.attachedReportName || "No report attached"}</p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {selected.patient?._id && (
                <button
                  type="button"
                  className="doctor-modal-close-btn"
                  style={{ flex: 1, background: "#eef0ff", color: "#535cd1" }}
                  onClick={() => {
                    const pid = selected.patient._id;
                    setSelected(null);
                    navigate(`/doctor/patient-details/${pid}`);
                  }}
                >
                  Open Patient Details
                </button>
              )}
              <button
                type="button"
                className="doctor-modal-close-btn"
                style={{ flex: 1 }}
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorAppointments;
