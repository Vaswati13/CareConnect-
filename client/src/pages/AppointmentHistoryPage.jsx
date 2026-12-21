import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, History, Search } from "lucide-react";
import { appointmentsApi } from "../services/api";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatusBadge
} from "../components/common/StateViews";
import AppointmentDetailsModal from "../components/common/AppointmentDetailsModal";
import {
  formatShortDate,
  getApiErrorMessage,
  isUpcomingAppointment
} from "../utils/formatters";
import "./AppointmentsListPage.css";

function AppointmentHistoryPage() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setError("");
      const response = await appointmentsApi.getMyAppointments();
      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load appointment history."));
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
          setError(getApiErrorMessage(err, "Unable to load appointment history."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const historyList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments
      .filter((apt) => !isUpcomingAppointment(apt))
      .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
      .filter((apt) => {
        if (filter === "Completed") return apt.status === "Completed";
        if (filter === "Cancelled") return apt.status === "Cancelled";
        return true;
      })
      .filter((apt) => {
        if (!q) return true;
        return (
          apt.appointmentId?.toLowerCase().includes(q) ||
          apt.doctor?.name?.toLowerCase().includes(q) ||
          apt.department?.toLowerCase().includes(q) ||
          apt.hospital?.toLowerCase().includes(q)
        );
      });
  }, [appointments, filter, search]);

  return (
    <div className="cc-page">
      <PageHeader
        title="Appointment History"
        subtitle="Review your completed, cancelled, and past consultations."
      />

      <ErrorBanner message={error} onRetry={fetchAppointments} />

      <div className="cc-card cc-card-padded">
        <div className="cc-toolbar">
          <div className="cc-pill-group">
            {["All", "Completed", "Cancelled"].map((tab) => (
              <button
                type="button"
                key={tab}
                className={`cc-pill ${filter === tab ? "active" : ""}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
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
          <LoadingState message="Loading appointment history..." />
        ) : historyList.length === 0 ? (
          <EmptyState
            icon={History}
            title="No appointment history yet"
            description="Completed, cancelled, and past appointments will appear here."
            actionLabel="Book Appointment"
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
                {historyList.map((apt) => (
                  <tr key={apt._id}>
                    <td>
                      <div className="cc-table-primary">
                        {apt.doctor?.name || "Doctor unavailable"}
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
                      <button
                        type="button"
                        className="cc-btn cc-btn-secondary cc-btn-sm"
                        onClick={() => setSelectedAppointment(apt)}
                      >
                        <Eye size={14} />
                        Details
                      </button>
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
    </div>
  );
}

export default AppointmentHistoryPage;
