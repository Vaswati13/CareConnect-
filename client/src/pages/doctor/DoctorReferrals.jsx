import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Share2,
  RefreshCw,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
  UserRound,
  Eye
} from "lucide-react";

import { doctorReferralsApi } from "../../services/api";
import "./DoctorReferrals.css";

function formatDateTime(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function DoctorReferrals() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};

  const [referrals, setReferrals] = useState([]);
  const [direction, setDirection] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReferrals = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");

      const response = await doctorReferralsApi.getAll();
      setReferrals(response.data.referrals || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load referral records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReferrals(false);
  }, [loadReferrals]);

  const handleStatusChange = async (referralId, nextStatus) => {
    try {
      setUpdatingId(referralId);
      setError("");
      setMessage("");

      const response = await doctorReferralsApi.updateStatus(
        referralId,
        nextStatus
      );
      setMessage(response.data.message || `Referral marked as ${nextStatus}.`);
      await loadReferrals(true);
      outletContext.refreshNotifications?.();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update referral status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const stats = useMemo(() => {
    return {
      total: referrals.length,
      outgoing: referrals.filter((r) => r.direction === "outgoing").length,
      incoming: referrals.filter((r) => r.direction === "incoming").length,
      pending: referrals.filter((r) => r.status === "Pending").length
    };
  }, [referrals]);

  const filteredReferrals = useMemo(() => {
    const q = search.trim().toLowerCase();

    return referrals.filter((item) => {
      if (direction !== "all" && item.direction !== direction) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (!q) return true;

      return (
        item.referralId?.toLowerCase().includes(q) ||
        item.patient?.name?.toLowerCase().includes(q) ||
        item.patient?.patientId?.toLowerCase().includes(q) ||
        item.toDepartment?.toLowerCase().includes(q) ||
        item.toDoctor?.name?.toLowerCase().includes(q) ||
        item.referringDoctor?.name?.toLowerCase().includes(q) ||
        item.reason?.toLowerCase().includes(q)
      );
    });
  }, [referrals, direction, statusFilter, search]);

  return (
    <div className="doctor-referrals-page">
      <div className="doctor-referrals-header">
        <div>
          <span className="doctor-dashboard-eyebrow">DOCTOR PORTAL</span>
          <h1>Referral Management</h1>
          <p>
            Track outgoing and incoming patient referrals across CareConnect
            departments. To create a new referral, open a patient from My Patients.
          </p>
        </div>

        <div className="doctor-referrals-header-actions">
          <button
            type="button"
            className="doctor-referrals-primary-btn"
            onClick={() => navigate("/doctor/patients")}
          >
            <UserRound size={16} />
            Go to My Patients
          </button>

          <button
            type="button"
            className="doctor-referrals-refresh-btn"
            onClick={() => loadReferrals(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "doctor-referrals-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="doctor-referrals-stats">
        <div className="doctor-referrals-stat">
          <div className="doctor-referrals-stat-icon green">
            <Share2 size={21} />
          </div>
          <div>
            <span>Total Referrals</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="doctor-referrals-stat">
          <div className="doctor-referrals-stat-icon blue">
            <ArrowUpRight size={21} />
          </div>
          <div>
            <span>Outgoing (Sent)</span>
            <h2>{stats.outgoing}</h2>
          </div>
        </div>

        <div className="doctor-referrals-stat">
          <div className="doctor-referrals-stat-icon green">
            <ArrowDownLeft size={21} />
          </div>
          <div>
            <span>Incoming (Received)</span>
            <h2>{stats.incoming}</h2>
          </div>
        </div>

        <div className="doctor-referrals-stat">
          <div className="doctor-referrals-stat-icon amber">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{stats.pending}</h2>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="doctor-referrals-toolbar">
        <div className="doctor-referrals-tabs">
          {[
            { key: "all", label: `All (${stats.total})` },
            { key: "outgoing", label: `Outgoing (${stats.outgoing})` },
            { key: "incoming", label: `Incoming (${stats.incoming})` }
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              className={direction === tab.key ? "active" : ""}
              onClick={() => setDirection(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="doctor-referrals-filters">
          <div className="doctor-referrals-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search patient, department, doctor, or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="doctor-referrals-error">{error}</div>}
      {message && <div className="doctor-referrals-success">{message}</div>}

      {loading ? (
        <div className="doctor-referrals-empty">Loading referrals...</div>
      ) : filteredReferrals.length === 0 ? (
        <div className="doctor-referrals-empty">
          <Share2 size={36} />
          <h3>No referrals found</h3>
          <p>
            Patient referrals you create or receive from colleague doctors will
            appear here.
          </p>
        </div>
      ) : (
        <div className="doctor-referrals-list">
          {filteredReferrals.map((item) => (
            <div className="doctor-referral-card" key={item._id}>
              <div className="doctor-referral-card-top">
                <div className="doctor-referral-badges">
                  <strong>{item.referralId}</strong>
                  <span
                    className={`doctor-referral-dir ${item.direction}`}
                  >
                    {item.direction === "outgoing" ? (
                      <>
                        <ArrowUpRight size={13} /> Outgoing
                      </>
                    ) : (
                      <>
                        <ArrowDownLeft size={13} /> Incoming
                      </>
                    )}
                  </span>
                  <span
                    className={`doctor-referral-priority priority-${(
                      item.priority || "routine"
                    ).toLowerCase()}`}
                  >
                    {item.priority || "Routine"}
                  </span>
                </div>

                <span
                  className={`doctor-referral-status status-${(
                    item.status || "pending"
                  ).toLowerCase()}`}
                >
                  {item.status || "Pending"}
                </span>
              </div>

              <div className="doctor-referral-grid">
                <div>
                  <span>Patient</span>
                  <strong>{item.patient?.name || "Patient"}</strong>
                  <small>{item.patient?.patientId || "—"}</small>
                </div>

                <div>
                  <span>Referring Doctor</span>
                  <strong>{item.referringDoctor?.name || "Doctor"}</strong>
                  <small>
                    {item.fromDepartment || "—"} · {item.fromHospital || "—"}
                  </small>
                </div>

                <div>
                  <span>Destination</span>
                  <strong>
                    {item.toDepartment}
                    {item.toDoctor?.name ? ` — ${item.toDoctor.name}` : ""}
                  </strong>
                  <small>{item.toHospital || "—"}</small>
                </div>
              </div>

              <div className="doctor-referral-body">
                <p>
                  <strong>Reason:</strong> {item.reason}
                </p>
                {item.notes && (
                  <p>
                    <strong>Notes:</strong> {item.notes}
                  </p>
                )}
              </div>

              <div className="doctor-referral-footer">
                <small>Created: {formatDateTime(item.createdAt)}</small>

                <div className="doctor-referral-actions">
                  {item.canOpenPatientDetails && item.patient?._id && (
                    <button
                      type="button"
                      className="doctor-referral-btn"
                      onClick={() =>
                        navigate(`/doctor/patient-details/${item.patient._id}`)
                      }
                    >
                      <Eye size={14} />
                      Open Patient Details
                    </button>
                  )}

                  {item.direction === "incoming" &&
                    item.status === "Pending" && (
                      <button
                        type="button"
                        className="doctor-referral-btn accept"
                        disabled={updatingId === item._id}
                        onClick={() => handleStatusChange(item._id, "Accepted")}
                      >
                        <CheckCircle2 size={14} />
                        Accept Referral
                      </button>
                    )}

                  {item.direction === "incoming" &&
                    ["Pending", "Accepted"].includes(item.status) && (
                      <button
                        type="button"
                        className="doctor-referral-btn complete"
                        disabled={updatingId === item._id}
                        onClick={() =>
                          handleStatusChange(item._id, "Completed")
                        }
                      >
                        <CheckCircle2 size={14} />
                        Mark Completed
                      </button>
                    )}

                  {item.status === "Pending" && (
                    <button
                      type="button"
                      className="doctor-referral-btn cancel"
                      disabled={updatingId === item._id}
                      onClick={() => handleStatusChange(item._id, "Cancelled")}
                    >
                      <XCircle size={14} />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorReferrals;
