
import { useEffect, useState } from "react";
import {
  Search, CalendarDays, Clock, User, Stethoscope,
  Building2, Eye, ChevronLeft, ChevronRight,
  X, RefreshCw, Filter, ClipboardList, UserCheck
} from "lucide-react";
import { adminAppointmentsApi } from "../../services/api";
import "./AppointmentsManagement.css";

const STATUSES = ["Pending", "Confirmed", "Cancelled", "Completed"];

function AppointmentsManagement() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [hospital, setHospital] = useState("");
  const [department, setDepartment] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [checkingInId, setCheckingInId] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAppointmentsApi.getAppointments({
        page,
        limit: 10,
        search: search.trim(),
        status,
        hospital,
        department,
        date
      });

      const result = response.data;
      const list =
        result.appointments ||
        result.data?.appointments ||
        result.data ||
        [];

      setAppointments(Array.isArray(list) ? list : []);
      setTotalPages(
        result.totalPages ||
        result.pagination?.totalPages ||
        result.data?.totalPages ||
        1
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Appointments load nahi ho paaye. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [page, status, hospital, department, date]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAppointments();
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);

      await adminAppointmentsApi.updateStatus(
        appointmentId,
        newStatus
      );

      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment.appointmentId === appointmentId
            ? { ...appointment, status: newStatus }
            : appointment
        )
      );

      setSelectedAppointment((previous) =>
        previous?.appointmentId === appointmentId
          ? { ...previous, status: newStatus }
          : previous
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Appointment status update nahi ho paaya."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Check-in eligibility
  const isEligibleForCheckIn = (appointment) => {
    if (!appointment.appointmentDate) return false;

    const appointmentDate = new Date(appointment.appointmentDate);
    const today = new Date();

    const isToday =
      appointmentDate.getFullYear() === today.getFullYear() &&
      appointmentDate.getMonth() === today.getMonth() &&
      appointmentDate.getDate() === today.getDate();

    return (
      isToday &&
      appointment.appointmentType === "In-person" &&
      ["Pending", "Confirmed"].includes(appointment.status) &&
      !appointment.queueToken &&
      (!appointment.queueStatus ||
        appointment.queueStatus === "Not Checked In")
    );
  };

  // Admin checks in patient
  const handleCheckIn = async (appointment) => {
    const confirmed = window.confirm(
      `Check in ${patientName(appointment)} for this appointment?`
    );

    if (!confirmed) return;

    try {
      setCheckingInId(appointment.appointmentId);

      const response = await adminAppointmentsApi.checkIn(
        appointment.appointmentId
      );

      const updatedAppointment =
        response.data.appointment;

      setAppointments((previous) =>
        previous.map((item) =>
          item.appointmentId === appointment.appointmentId
            ? { ...item, ...updatedAppointment }
            : item
        )
      );

      setSelectedAppointment((previous) =>
        previous?.appointmentId === appointment.appointmentId
          ? { ...previous, ...updatedAppointment }
          : previous
      );

      alert(
        `Patient checked in successfully!\nQueue Token: ${response.data.queueToken}`
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Patient check-in failed. Please try again."
      );
    } finally {
      setCheckingInId("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setHospital("");
    setDepartment("");
    setDate("");
    setPage(1);
  };

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatTime = (value) => {
    if (!value) return "—";
    return value;
  };

  const patientName = (appointment) =>
    appointment.patient?.name || "Unknown patient";

  const doctorName = (appointment) =>
    appointment.doctor?.name || "Unknown doctor";

  return (
    <div className="appointments-page">
      <div className="appointments-heading">
        <div>
          <h1>Appointments Management</h1>
          <p>View and manage patient appointments.</p>
        </div>

        <button
          className="appointment-refresh-btn"
          onClick={fetchAppointments}
          title="Refresh appointments"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="appointment-summary">
        <div className="appointment-summary-icon">
          <CalendarDays size={23} />
        </div>
        <div>
          <span>Appointments on this page</span>
          <h2>{appointments.length}</h2>
        </div>
      </div>

      <form className="appointment-filters" onSubmit={handleSearch}>
        <div className="appointment-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search appointment, patient, doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Hospital"
          value={hospital}
          onChange={(e) => {
            setHospital(e.target.value);
            setPage(1);
          }}
        />

        <input
          type="text"
          placeholder="Department"
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
        />

        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
        />

        <button type="submit" className="appointment-search-btn">
          <Filter size={16} /> Search
        </button>

        <button
          type="button"
          className="appointment-clear-btn"
          onClick={clearFilters}
        >
          Clear
        </button>
      </form>

      {error && <div className="appointment-error">{error}</div>}

      <div className="appointments-table-card">
        <div className="appointments-table-title">
          <h2>All Appointments</h2>
          <span>Page {page} of {totalPages}</span>
        </div>

        {loading ? (
          <div className="appointment-message">
            Loading appointments...
          </div>
        ) : appointments.length === 0 ? (
          <div className="appointment-message">
            <ClipboardList size={35} />
            <h3>No appointments found</h3>
            <p>Appointments will appear here when patients book them.</p>
          </div>
        ) : (
          <div className="appointments-table-scroll">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>Appointment ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Hospital / Department</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Check-in</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment._id || appointment.appointmentId}>
                    <td>
                      <strong>{appointment.appointmentId}</strong>
                    </td>

                    <td>
                      <div className="appointment-person">
                        <User size={16} />
                        <div>
                          <strong>{patientName(appointment)}</strong>
                          <small>
                            {appointment.patient?.patientId || "—"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="appointment-person">
                        <Stethoscope size={16} />
                        <div>
                          <strong>{doctorName(appointment)}</strong>
                          <small>
                            {appointment.doctor?.doctorId || "—"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong>{appointment.hospital}</strong>
                      <small className="appointment-subtext">
                        {appointment.department}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {formatDate(appointment.appointmentDate)}
                      </strong>
                      <small className="appointment-subtext">
                        {formatTime(appointment.timeSlot)}
                      </small>
                    </td>

                    <td>
                      <span className={`appointment-status status-${(appointment.status || "pending").toLowerCase()}`}>
                        {appointment.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      {appointment.queueToken ? (
                        <div className="appointment-queue-info">
                          <strong>{appointment.queueToken}</strong>
                          <small>
                            {appointment.queueStatus || "Waiting"}
                          </small>
                        </div>
                      ) : isEligibleForCheckIn(appointment) ? (
                        <button
                          className="appointment-checkin-btn"
                          disabled={
                            checkingInId === appointment.appointmentId
                          }
                          onClick={() => handleCheckIn(appointment)}
                        >
                          <UserCheck size={15} />
                          {checkingInId === appointment.appointmentId
                            ? "Checking in..."
                            : "Check-in"}
                        </button>
                      ) : (
                        <span className="appointment-not-eligible">
                          Not eligible
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        className="appointment-view-btn"
                        onClick={() => setSelectedAppointment(appointment)}
                      >
                        <Eye size={16} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && appointments.length > 0 && (
          <div className="appointment-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={17} /> Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>

      {selectedAppointment && (
        <div
          className="appointment-modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="appointment-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="appointment-modal-header">
              <div>
                <h2>Appointment Details</h2>
                <p>{selectedAppointment.appointmentId}</p>
              </div>
              <button onClick={() => setSelectedAppointment(null)}>
                <X size={21} />
              </button>
            </div>

            <div className="appointment-detail-grid">
              <div>
                <label>Patient Name</label>
                <strong>{patientName(selectedAppointment)}</strong>
              </div>
              <div>
                <label>Patient ID</label>
                <strong>
                  {selectedAppointment.patient?.patientId || "—"}
                </strong>
              </div>
              <div>
                <label>Patient Email</label>
                <strong>
                  {selectedAppointment.patient?.email || "—"}
                </strong>
              </div>
              <div>
                <label>Patient Phone</label>
                <strong>
                  {selectedAppointment.patient?.phone || "—"}
                </strong>
              </div>
              <div>
                <label>Doctor</label>
                <strong>{doctorName(selectedAppointment)}</strong>
              </div>
              <div>
                <label>Doctor Specialization</label>
                <strong>
                  {selectedAppointment.doctor?.specialization || "—"}
                </strong>
              </div>
              <div>
                <label>Hospital</label>
                <strong>{selectedAppointment.hospital || "—"}</strong>
              </div>
              <div>
                <label>Department</label>
                <strong>{selectedAppointment.department || "—"}</strong>
              </div>
              <div>
                <label>Appointment Date</label>
                <strong>
                  {formatDate(selectedAppointment.appointmentDate)}
                </strong>
              </div>
              <div>
                <label>Time Slot</label>
                <strong>{selectedAppointment.timeSlot || "—"}</strong>
              </div>
              <div>
                <label>Appointment Type</label>
                <strong>
                  {selectedAppointment.appointmentType || "—"}
                </strong>
              </div>
              <div>
                <label>Age / Gender</label>
                <strong>
                  {selectedAppointment.age ?? "—"} /{" "}
                  {selectedAppointment.gender || "—"}
                </strong>
              </div>
              <div>
                <label>Blood Group</label>
                <strong>
                  {selectedAppointment.bloodGroup || "—"}
                </strong>
              </div>
              <div>
                <label>Queue Token</label>
                <strong>
                  {selectedAppointment.queueToken || "Not assigned"}
                </strong>
              </div>
              <div>
                <label>Queue Status</label>
                <strong>
                  {selectedAppointment.queueStatus || "—"}
                </strong>
              </div>
            </div>

            {isEligibleForCheckIn(selectedAppointment) && (
              <div className="appointment-status-update">
                <button
                  className="appointment-checkin-btn"
                  disabled={
                    checkingInId === selectedAppointment.appointmentId
                  }
                  onClick={() => handleCheckIn(selectedAppointment)}
                >
                  <UserCheck size={16} />
                  {checkingInId === selectedAppointment.appointmentId
                    ? "Checking in..."
                    : "Check-in Patient"}
                </button>
              </div>
            )}

            <div className="appointment-detail-section">
              <label>Reason for Appointment</label>
              <p>{selectedAppointment.reason || "Not provided"}</p>
            </div>

            <div className="appointment-detail-section">
              <label>Symptoms</label>
              <p>
                {selectedAppointment.symptoms?.length
                  ? selectedAppointment.symptoms.join(", ")
                  : "No symptoms added"}
              </p>
            </div>

            <div className="appointment-detail-section">
              <label>Previous Medical History</label>
              <p>
                {selectedAppointment.previousMedicalHistory || "Not provided"}
              </p>
            </div>

            <div className="appointment-detail-section">
              <label>Additional Notes</label>
              <p>
                {selectedAppointment.additionalNotes || "No additional notes"}
              </p>
            </div>

            <div className="appointment-detail-section">
              <label>Attached Report</label>
              {selectedAppointment.reportUrl ? (
                <a
                  href={selectedAppointment.reportUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {selectedAppointment.attachedReportName || "View report"}
                </a>
              ) : (
                <p>No report attached</p>
              )}
            </div>

            <div className="appointment-status-update">
              <label>Update Appointment Status</label>
              <select
                value={selectedAppointment.status || "Pending"}
                disabled={
                  updatingId === selectedAppointment.appointmentId
                }
                onChange={(e) =>
                  handleStatusUpdate(
                    selectedAppointment.appointmentId,
                    e.target.value
                  )
                }
              >
                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              {updatingId === selectedAppointment.appointmentId && (
                <small>Updating status...</small>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentsManagement;
