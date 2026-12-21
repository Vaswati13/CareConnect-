
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Clock,
  Stethoscope,
  CheckCircle,
  PhoneCall,
  Check
} from "lucide-react";

import { doctorQueueApi } from "../../services/api";
import "./DoctorQueue.css";

function DoctorQueue() {
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    waiting: 0,
    inProgress: 0,
    completed: 0
  });

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchQueue = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await doctorQueueApi.getQueue();

      setQueue(response.data.queue || []);

      setStats({
        total: response.data.stats?.total ?? 0,
        waiting: response.data.stats?.waiting ?? 0,
        inProgress: response.data.stats?.inProgress ?? 0,
        completed: response.data.stats?.completed ?? 0
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load today's queue."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const filteredQueue = useMemo(() => {
    const term = search.trim().toLowerCase();

    return queue.filter((item) => {
      const patient = item.patient || {};

      return (
        !term ||
        patient.name?.toLowerCase().includes(term) ||
        patient.patientId?.toLowerCase().includes(term) ||
        item.appointmentId?.toLowerCase().includes(term) ||
        item.queueToken?.toLowerCase().includes(term)
      );
    });
  }, [queue, search]);

  const handleCallPatient = async (appointmentId) => {
    try {
      setActionId(appointmentId);
      setError("");
      setSuccess("");

      const response = await doctorQueueApi.callPatient(appointmentId);

      setSuccess(
        response.data.message || "Patient called successfully."
      );

      await fetchQueue();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to call patient."
      );
    } finally {
      setActionId("");
    }
  };

  const handleCompletePatient = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to complete this consultation?"
    );

    if (!confirmed) return;

    try {
      setActionId(appointmentId);
      setError("");
      setSuccess("");

      const response = await doctorQueueApi.completePatient(appointmentId);

      setSuccess(
        response.data.message || "Consultation completed successfully."
      );

      await fetchQueue();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete consultation."
      );
    } finally {
      setActionId("");
    }
  };

  const formatTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusClass = (status) => {
    if (status === "Waiting") return "waiting";
    if (status === "In Progress") return "in-progress";
    if (status === "Completed") return "completed";
    return "";
  };

  return (
    <div className="doctor-queue-page">

      {/* Header */}
      <div className="doctor-queue-header">
        <div>
          <h1>Queue Management</h1>
          <p>
            Manage today's checked-in patients and consultation queue.
          </p>
        </div>

        <button
          className="doctor-queue-refresh-btn"
          onClick={fetchQueue}
          disabled={loading || Boolean(actionId)}
        >
          <RefreshCw size={17} />
          Refresh Queue
        </button>
      </div>

      {/* Statistics */}
      <div className="doctor-queue-stats">

        <div className="doctor-queue-stat">
          <Users size={23} />
          <div>
            <span>Total Patients</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="doctor-queue-stat">
          <Clock size={23} />
          <div>
            <span>Waiting</span>
            <h2>{stats.waiting}</h2>
          </div>
        </div>

        <div className="doctor-queue-stat">
          <Stethoscope size={23} />
          <div>
            <span>In Progress</span>
            <h2>{stats.inProgress}</h2>
          </div>
        </div>

        <div className="doctor-queue-stat">
          <CheckCircle size={23} />
          <div>
            <span>Completed</span>
            <h2>{stats.completed}</h2>
          </div>
        </div>

      </div>

      {/* Search */}
      <div className="doctor-queue-toolbar">
        <div className="doctor-queue-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient name, ID, appointment ID or token..."
          />
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="doctor-queue-error">
          {error}
        </div>
      )}

      {success && (
        <div className="doctor-queue-success">
          {success}
        </div>
      )}

      {/* Queue Table */}
      {loading ? (
        <div className="doctor-queue-empty">
          Loading today's queue...
        </div>
      ) : filteredQueue.length === 0 ? (
        <div className="doctor-queue-empty">
          <Users size={38} />
          <h3>
            {queue.length === 0
              ? "No patients in today's queue"
              : "No matching patients found"}
          </h3>
          <p>
            {queue.length === 0
              ? "Patients will appear here after reception checks them in."
              : "Try searching with another patient name, ID or token."}
          </p>
        </div>
      ) : (
        <div className="doctor-queue-table-wrap">
          <table className="doctor-queue-table">
            <thead>
              <tr>
                <th>Queue Token</th>
                <th>Patient Details</th>
                <th>Appointment ID</th>
                <th>Check-in Time</th>
                <th>Department</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredQueue.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong className="doctor-queue-token">
                      {item.queueToken || "—"}
                    </strong>
                  </td>

                  <td>
                    <strong>
                      {item.patient?.name || "Patient"}
                    </strong>
                    <small>
                      {item.patient?.patientId || "—"}
                    </small>
                  </td>

                  <td>{item.appointmentId}</td>

                  <td>{formatTime(item.checkedInAt)}</td>

                  <td>{item.department || "—"}</td>

                  <td>
                    <span
                      className={`doctor-queue-status ${getStatusClass(
                        item.queueStatus
                      )}`}
                    >
                      {item.queueStatus}
                    </span>
                  </td>

                  <td>
                    {item.queueStatus === "Waiting" && (
                      <button
                        className="doctor-queue-action-btn call"
                        onClick={() =>
                          handleCallPatient(item.appointmentId)
                        }
                        disabled={Boolean(actionId)}
                      >
                        <PhoneCall size={15} />
                        {actionId === item.appointmentId
                          ? "Processing..."
                          : "Call Patient"}
                      </button>
                    )}

                    {item.queueStatus === "In Progress" && (
                      <button
                        className="doctor-queue-action-btn complete"
                        onClick={() =>
                          handleCompletePatient(item.appointmentId)
                        }
                        disabled={Boolean(actionId)}
                      >
                        <Check size={15} />
                        {actionId === item.appointmentId
                          ? "Processing..."
                          : "Complete"}
                      </button>
                    )}

                    {item.queueStatus === "Completed" && (
                      <span className="doctor-queue-done">
                        <CheckCircle size={15} />
                        Finished
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default DoctorQueue;
