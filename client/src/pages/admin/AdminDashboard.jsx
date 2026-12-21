import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Users,
  Stethoscope,
  Building2,
  CalendarDays,
  Settings,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  ArrowUpRight
} from "lucide-react";

import "./AdminDashboard.css";
import { adminDashboardApi } from "../../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const admin =
    outletContext.admin ||
    (() => {
      try {
        const stored = localStorage.getItem("adminUser");
        return stored ? JSON.parse(stored) : { name: "Administrator" };
      } catch {
        return { name: "Administrator" };
      }
    })();

  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const fetchDashboardStats = async () => {
    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await adminDashboardApi.getStats();
      const data = response.data;

      if (!data.success) {
        throw new Error(data.message || "Unable to load dashboard data");
      }

      setStats(data.stats);
      setRecentAppointments(data.recentAppointments || []);
    } catch (err) {
      setStatsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    if (admin) {
      fetchDashboardStats();
    }
  }, [Boolean(admin)]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const moduleItems = [
    { name: "Patients", icon: Users, route: "/admin/patients" },
    { name: "Doctors", icon: Stethoscope, route: "/admin/doctors" },
    { name: "Hospitals", icon: Building2, route: "/admin/hospitals" },
    { name: "Appointments", icon: CalendarDays, route: "/admin/appointments" },
    { name: "Settings", icon: Settings, route: "/admin/settings" }
  ];

  const statisticCards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients,
      icon: Users,
      color: "blue"
    },
    {
      title: "Total Doctors",
      value: stats?.totalDoctors,
      icon: Stethoscope,
      color: "purple"
    },
    {
      title: "Total Hospitals",
      value: stats?.totalHospitals,
      icon: Building2,
      color: "orange"
    },
    {
      title: "Total Appointments",
      value: stats?.totalAppointments,
      icon: CalendarDays,
      color: "green"
    }
  ];

  const totalApptsCount = Number(stats?.totalAppointments) || 0;

  const appointmentStats = [
    {
      title: "Pending",
      value: stats?.pendingAppointments,
      icon: Clock,
      color: "pending"
    },
    {
      title: "Confirmed",
      value: stats?.confirmedAppointments,
      icon: CheckCircle,
      color: "confirmed"
    },
    {
      title: "Completed",
      value: stats?.completedAppointments,
      icon: CheckCircle,
      color: "completed"
    },
    {
      title: "Cancelled",
      value: stats?.cancelledAppointments,
      icon: XCircle,
      color: "cancelled"
    }
  ];

  return (
    <div className="admin-dashboard-content">
      <section className="admin-welcome">
        <div className="admin-welcome-decor" aria-hidden="true">
          <span className="admin-welcome-ring admin-welcome-ring-1" />
          <span className="admin-welcome-ring admin-welcome-ring-2" />
        </div>

        <div className="admin-welcome-copy">
          <span className="admin-welcome-tag">ADMINISTRATION</span>
          <h1>Welcome, {admin?.name || "Admin"}!</h1>
          <p>
            Manage patients, doctors, hospitals and appointments
            from one place.
          </p>
        </div>

        <div className="admin-welcome-visual">
          <div className="admin-welcome-illustration" aria-hidden="true">
            <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="18" y="22" width="144" height="84" rx="18" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" />
              <rect x="34" y="38" width="44" height="52" rx="12" fill="rgba(255,255,255,0.18)" />
              <path d="M56 50V70M46 60H66" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              <path d="M90 66H104L112 46L122 76L131 58L138 66H148" stroke="#DBEAFE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="140" cy="40" r="6" fill="#A78BFA" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="90" y="82" width="56" height="6" rx="3" fill="rgba(255,255,255,0.28)" />
            </svg>
          </div>
          <div className="admin-welcome-icon">
            <ShieldCheck size={56} />
          </div>
        </div>
      </section>

      {/* Dashboard Statistics */}
      <section className="dashboard-data-section">
        <div className="dashboard-data-heading">
          <div>
            <h2>System Overview</h2>
            <p>Live information from your CareConnect database.</p>
          </div>

          <button
            className="dashboard-refresh-btn"
            onClick={fetchDashboardStats}
            disabled={statsLoading}
          >
            <RefreshCw size={16} className={statsLoading ? "adm-spin-icon" : ""} />
            {statsLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {statsError && (
          <div className="dashboard-data-error">
            <span>{statsError}</span>
            <button onClick={fetchDashboardStats}>Try Again</button>
          </div>
        )}

        <div className="dashboard-stat-grid">
          {statisticCards.map((item) => {
            const Icon = item.icon;

            return (
              <div className={`dashboard-stat-card card-${item.color}`} key={item.title}>
                <div className={`dashboard-stat-icon ${item.color}`}>
                  <Icon size={23} />
                </div>

                <div className="dashboard-stat-info">
                  <p>{item.title}</p>
                  <h3>{statsLoading ? "..." : (item.value ?? 0)}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Appointment Status */}
      <section className="dashboard-data-section">
        <div className="dashboard-data-heading">
          <div>
            <h2>Appointment Status</h2>
            <p>Current appointment distribution.</p>
          </div>
        </div>

        <div className="appointment-status-grid">
          {appointmentStats.map((item) => {
            const Icon = item.icon;
            const numericVal = Number(item.value) || 0;
            const pct =
              totalApptsCount > 0
                ? Math.min(100, Math.round((numericVal / totalApptsCount) * 100))
                : 0;

            return (
              <div
                className={`appointment-status-card ${item.color}`}
                key={item.title}
              >
                <div className="appointment-status-top">
                  <div>
                    <span>{item.title}</span>
                    <h3>{statsLoading ? "..." : (item.value ?? 0)}</h3>
                  </div>

                  <div className="appointment-status-icon-wrap">
                    <Icon size={22} />
                  </div>
                </div>

                <div className="appointment-status-bar-track" aria-hidden="true">
                  <div
                    className="appointment-status-bar-fill"
                    style={{ width: statsLoading ? "0%" : `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Appointments */}
      <section className="dashboard-data-section">
        <div className="dashboard-data-heading">
          <div>
            <h2>Recent Appointments</h2>
            <p>Latest five appointment records.</p>
          </div>

          <button
            className="dashboard-view-all-btn"
            onClick={() => navigate("/admin/appointments")}
          >
            <span>View All</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        {statsLoading ? (
          <div className="dashboard-empty">Loading appointments...</div>
        ) : recentAppointments.length === 0 ? (
          <div className="dashboard-empty">
            No appointment records found yet.
          </div>
        ) : (
          <div className="recent-appointments-table-wrap">
            <table className="recent-appointments-table">
              <thead>
                <tr>
                  <th>Appointment ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr key={appointment._id || appointment.appointmentId}>
                    <td className="adm-id-cell">{appointment.appointmentId}</td>
                    <td className="adm-name-cell">
                      {appointment.patient?.name || "Unknown Patient"}
                    </td>
                    <td>
                      {appointment.doctor?.name || "Unknown Doctor"}
                    </td>
                    <td>{formatDate(appointment.appointmentDate)}</td>
                    <td>{appointment.timeSlot || "N/A"}</td>
                    <td>
                      <span
                        className={`appointment-status-badge ${
                          appointment.status?.toLowerCase()
                        }`}
                      >
                        {appointment.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* System Management */}
      <section className="admin-section-heading">
        <div>
          <h2>System Management</h2>
          <p>Choose a module to manage CareConnect.</p>
        </div>
      </section>

      <section className="admin-module-grid">
        {moduleItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="admin-module-card"
              key={item.name}
              onClick={() => navigate(item.route)}
              style={{ cursor: "pointer" }}
            >
              <div className="admin-module-card-top">
                <div className="admin-module-icon">
                  <Icon size={24} />
                </div>
                <span className="admin-module-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </div>

              <h3>{item.name}</h3>

              <p>Manage and monitor {item.name.toLowerCase()}.</p>

              <span className="admin-module-status">Open Module</span>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default AdminDashboard;
