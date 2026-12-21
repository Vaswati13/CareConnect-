import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarClock,
  CalendarPlus,
  Clock,
  Eye,
  RefreshCw,
  Search,
  X,
  XCircle
} from "lucide-react";
import { appointmentsApi } from "../services/api";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatusBadge,
  SuccessBanner
} from "../components/common/StateViews";
import AppointmentDetailsModal from "../components/common/AppointmentDetailsModal";
import {
  formatShortDate,
  getApiErrorMessage,
  isUpcomingAppointment
} from "../utils/formatters";
import "./AppointmentsListPage.css";

function getTomorrowIso() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

function UpcomingAppointmentsPage() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [rescheduling, setRescheduling] = useState(false);
  const [minDate] = useState(() => getTomorrowIso());

  const fetchAppointments = useCallback(async () => {
    try {
      setError("");
      const response = await appointmentsApi.getMyAppointments();
      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load upcoming appointments."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    appointmentsApi
      .getMyAppointments()
      .then((response) => {
        if (active) setAppointments(response.data.appointments || []);
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load upcoming appointments."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcomingList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments
      .filter(isUpcomingAppointment)
      .filter((apt) =>
        statusFilter === "All" ? true : apt.status === statusFilter
      )
      .filter((apt) => {
        if (!q) return true;
        return (
          apt.appointmentId?.toLowerCase().includes(q) ||
          apt.doctor?.name?.toLowerCase().includes(q) ||
          apt.department?.toLowerCase().includes(q) ||
          apt.hospital?.toLowerCase().includes(q)
        );
      });
  }, [appointments, statusFilter, search]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      setError("");
      setMessage("");
      const response = await appointmentsApi.cancelAppointment(cancelTarget._id);
      setMessage(
        response.data.message ||
          `Appointment ${cancelTarget.appointmentId} cancelled.`
      );
      setCancelTarget(null);
      await fetchAppointments();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to cancel appointment."));
    } finally {
      setCancelling(false);
    }
  };

  const openRescheduleModal = (apt) => {
    setRescheduleTarget(apt);
    setNewDate(
      apt.appointmentDate
        ? new Date(apt.appointmentDate).toISOString().split("T")[0]
        : minDate
    );
    setNewSlot(apt.timeSlot || "");
    setError("");
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    try {
      setRescheduling(true);
      setError("");
      setMessage("");
      const response = await appointmentsApi.rescheduleAppointment(
        rescheduleTarget._id,
        {
          appointmentDate: newDate,
          timeSlot: newSlot
        }
      );
      setMessage(response.data.message || "Appointment rescheduled successfully.");
      setRescheduleTarget(null);
      await fetchAppointments();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reschedule appointment."));
    } finally {
      setRescheduling(false);
    }
  };

  const rescheduleSlots = rescheduleTarget?.doctor?.timeSlots || [];

  return (
    <div className="cc-page">
      <PageHeader
        title="Upcoming Appointments"
        subtitle="View, reschedule, or cancel your scheduled consultations."
        actions={
          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={() => navigate("/book-appointment")}
          >
            <CalendarPlus size={16} />
            Book Appointment
          </button>
        }
      />

      <SuccessBanner message={message} />
      <ErrorBanner message={error} onRetry={fetchAppointments} />

      <div className="cc-card cc-card-padded">
        <div className="cc-toolbar">
          <div className="cc-pill-group">
            {["All", "Confirmed", "Pending"].map((status) => (
              <button
                type="button"
                key={status}
                className={`cc-pill ${statusFilter === status ? "active" : ""}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="cc-filter-search">
            <Search size={15} />
            <input
              type="search"
              className="cc-input cc-filter-search-input"
              placeholder="Search doctor, hospital, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading upcoming appointments..." />
        ) : upcomingList.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description="No scheduled upcoming appointments match your current filter."
            actionLabel="Book New Appointment"
            onAction={() => navigate("/book-appointment")}
          />
        ) : (
          <div className="cc-table-wrap">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Doctor Name</th>
                  <th>Department</th>
                  <th>Hospital</th>
                  <th>Appointment Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {upcomingList.map((apt) => (
                  <tr key={apt._id}>
                    <td>
                      <div className="cc-table-primary">
                        {apt.doctor?.name || "Assigned at Hospital"}
                      </div>
                      <div className="cc-table-sub">{apt.appointmentId}</div>
                    </td>
                    <td>{apt.department}</td>
                    <td>{apt.hospital}</td>
                    <td>{formatShortDate(apt.appointmentDate)}</td>
                    <td>{apt.timeSlot}</td>
                    <td>
                      <span className="cc-badge cc-badge-neutral">
                        {apt.appointmentType}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={apt.status} />
                    </td>
                    <td>
                      <div className="cc-row-actions">
                        <button
                          type="button"
                          className="cc-btn cc-btn-secondary cc-btn-sm"
                          onClick={() => setSelectedAppointment(apt)}
                        >
                          <Eye size={14} />
                          Details
                        </button>
                        <button
                          type="button"
                          className="cc-btn cc-btn-soft cc-btn-sm"
                          onClick={() => openRescheduleModal(apt)}
                        >
                          <RefreshCw size={13} />
                          Reschedule
                        </button>
                        <button
                          type="button"
                          className="cc-btn cc-btn-danger-soft cc-btn-sm"
                          onClick={() => setCancelTarget(apt)}
                        >
                          <XCircle size={13} />
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AppointmentDetailsModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="cc-modal-backdrop" onClick={() => setCancelTarget(null)}>
          <div
            className="cc-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="cc-modal-header">
              <div>
                <h3>Cancel Appointment</h3>
                <p className="cc-modal-sub">{cancelTarget.appointmentId}</p>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setCancelTarget(null)}
              >
                <X size={17} />
              </button>
            </div>
            <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>
              Are you sure you want to cancel your appointment with{" "}
              <strong>{cancelTarget.doctor?.name || "your doctor"}</strong> at{" "}
              <strong>{cancelTarget.hospital}</strong> on{" "}
              <strong>{formatShortDate(cancelTarget.appointmentDate)}</strong>?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
              >
                Keep Appointment
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-danger-soft"
                onClick={handleConfirmCancel}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="cc-modal-backdrop"
          onClick={() => setRescheduleTarget(null)}
        >
          <form
            className="cc-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmReschedule}
          >
            <div className="cc-modal-header">
              <div>
                <h3>Reschedule Appointment</h3>
                <p className="cc-modal-sub">
                  {rescheduleTarget.appointmentId} ·{" "}
                  {rescheduleTarget.doctor?.name}
                </p>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setRescheduleTarget(null)}
              >
                <X size={17} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="cc-field">
                <label className="cc-label" htmlFor="resched-date">
                  New Future Date <span className="cc-required">*</span>
                </label>
                <input
                  id="resched-date"
                  type="date"
                  className="cc-input"
                  min={minDate}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                />
              </div>

              <div className="cc-field">
                <label className="cc-label" htmlFor="resched-slot">
                  Available Time Slot <span className="cc-required">*</span>
                </label>
                {rescheduleSlots.length > 0 ? (
                  <select
                    id="resched-slot"
                    className="cc-select"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    required
                  >
                    <option value="">Select Time Slot</option>
                    {rescheduleSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="cc-alert cc-alert-info">
                    <Clock size={15} />
                    <span>
                      Using current slot: <strong>{rescheduleTarget.timeSlot}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 20
              }}
            >
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={() => setRescheduleTarget(null)}
                disabled={rescheduling}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cc-btn cc-btn-primary"
                disabled={rescheduling}
              >
                {rescheduling ? "Updating..." : "Save New Schedule"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default UpcomingAppointmentsPage;
