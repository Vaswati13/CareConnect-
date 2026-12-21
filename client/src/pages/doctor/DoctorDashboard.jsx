
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  CalendarDays,
  ClipboardList,
  AlertTriangle,
  Clock,
  RefreshCw,
  Stethoscope,
  CheckCircle2,
  Activity,
  Building2,
  ArrowUpRight,
  CalendarCheck2,
  UserRound,
  TrendingUp,
  ChevronRight
} from "lucide-react";

import {
  doctorAppointmentsApi,
  doctorDashboardApi,
  doctorPatientsApi
} from "../../services/api";
import "./DoctorDashboard.css";

function getStoredDoctor() {
  try {
    const raw = localStorage.getItem("doctorUser");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function DoctorDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [overviewErrors, setOverviewErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const doctor = getStoredDoctor();

  const loadDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setOverviewErrors([]);

      const [dashboardResult, appointmentsResult, patientsResult] =
        await Promise.allSettled([
          doctorDashboardApi.getDashboard(),
          doctorAppointmentsApi.getAppointments(),
          doctorPatientsApi.getPatients()
        ]);

      if (dashboardResult.status === "rejected") {
        throw dashboardResult.reason;
      }

      const dashboardData = dashboardResult.value.data;
      setStats(dashboardData.stats || {});
      setAppointments(dashboardData.appointments || []);
      setUpcomingAppointments(dashboardData.upcomingAppointments || []);

      const errors = [];
      if (appointmentsResult.status === "fulfilled") {
        setAllAppointments(appointmentsResult.value.data.appointments || []);
      } else {
        setAllAppointments([]);
        errors.push("Appointment trends and recent activity are unavailable.");
      }

      if (patientsResult.status === "fulfilled") {
        setPatients(patientsResult.value.data.patients || []);
      } else {
        setPatients([]);
        errors.push("Patient overview is unavailable.");
      }
      setOverviewErrors(errors);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients,
      icon: Users,
      color: "blue",
      description: "Unique patients assigned to you"
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments,
      icon: CalendarDays,
      color: "green",
      description: "Scheduled for today"
    },
    {
      title: "Pending Reviews",
      value: stats?.pendingReviews,
      icon: ClipboardList,
      color: "orange",
      description: "Awaiting your review"
    },
    {
      title: "Upcoming Appointments",
      value: stats?.upcomingAppointments,
      icon: Clock,
      color: "green",
      description: "Active scheduled visits"
    }
  ];

  const riskLevels = [
    {
      title: "Critical",
      value: stats?.criticalPatients,
      color: "critical"
    },
    {
      title: "High",
      value: stats?.highRiskPatients,
      color: "high"
    },
    {
      title: "Moderate",
      value: stats?.moderateRiskPatients,
      color: "moderate"
    },
    {
      title: "Low",
      value: stats?.lowRiskPatients,
      color: "low"
    }
  ];

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const dateKey = (value) => {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const appointmentCountsByDate = allAppointments.reduce((counts, item) => {
    if (item.status === "Cancelled") return counts;
    const key = dateKey(item.appointmentDate);
    if (key) counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});

  const appointmentTrend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    return {
      key,
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      dateLabel: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
      }),
      value: appointmentCountsByDate[key] || 0
    };
  });
  const maxTrendValue = Math.max(1, ...appointmentTrend.map((day) => day.value));

  const patientDepartmentCounts = patients.reduce((counts, patient) => {
    const department =
      patient.latestAppointment?.department || "Department not specified";
    counts[department] = (counts[department] || 0) + 1;
    return counts;
  }, {});
  const patientDepartmentEntries = Object.entries(patientDepartmentCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxDepartmentCount = Math.max(
    1,
    ...patientDepartmentEntries.map(([, count]) => count)
  );
  const recentPatients = [...patients]
    .sort(
      (a, b) =>
        new Date(b.latestAppointment?.appointmentDate || 0) -
        new Date(a.latestAppointment?.appointmentDate || 0)
    )
    .slice(0, 5);
  const recentActivity = [...allAppointments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.appointmentDate || 0) -
        new Date(a.createdAt || a.appointmentDate || 0)
    )
    .slice(0, 5);

  const formatAppointmentDate = (value) => {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="doctor-dashboard-loading">
        <div className="doctor-loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="doctor-dashboard">

      {/* Dashboard Header */}
      <div className="doctor-dashboard-header">
        <div>
          <span className="doctor-dashboard-eyebrow">
            DOCTOR PORTAL
          </span>

          <h1>
            Welcome back
            {doctor.name
              ? `, ${doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`}`
              : ", Doctor"}
            !
          </h1>

          <p>
            Here's your clinical overview for today.
          </p>

          <div className="doctor-dashboard-credentials">
            {doctor.specialization && (
              <span>
                <Stethoscope size={14} />
                {doctor.specialization}
              </span>
            )}
            {(doctor.hospital || doctor.department) && (
              <span>
                <Building2 size={14} />
                {[doctor.department, doctor.hospital].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>

          <div className="doctor-dashboard-date">
            <CalendarDays size={15} />
            <span>{currentDate}</span>
          </div>
        </div>

        <button
          className="doctor-refresh-button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "doctor-refresh-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="doctor-dashboard-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={() => loadDashboard(true)}>
            Try again
          </button>
        </div>
      )}

      {!stats && error && (
        <div className="doctor-dashboard-fatal-state">
          <div className="doctor-empty-icon">
            <Activity size={25} />
          </div>
          <h2>Dashboard data is unavailable</h2>
          <p>Check your connection, then try loading your CareConnect data again.</p>
          <button
            type="button"
            className="doctor-refresh-button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "doctor-refresh-spin" : ""}
            />
            Try again
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {stats && (
        <>
          <div className="doctor-dashboard-section-title">
            <div>
              <h2>Dashboard Overview</h2>
              <p>Your current patient and appointment statistics</p>
            </div>
            <Activity size={21} />
          </div>

          <div className="doctor-stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div className="doctor-stat-card" key={card.title}>
                  <div className={`doctor-stat-icon ${card.color}`}>
                    <Icon size={23} />
                  </div>

                  <div className="doctor-stat-content">
                    <p>{card.title}</p>
                    <h2>{card.value ?? 0}</h2>
                    <span>{card.description}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {overviewErrors.length > 0 && (
            <div className="doctor-dashboard-data-warning" role="status">
              <AlertTriangle size={17} />
              <span>{overviewErrors.join(" ")}</span>
            </div>
          )}

          <div className="doctor-dashboard-analytics">
            <section className="doctor-dashboard-panel doctor-trend-panel">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">SCHEDULE</span>
                  <h2>Appointment trends</h2>
                  <p>Non-cancelled appointments over the last seven days</p>
                </div>
                <span className="doctor-panel-heading-icon">
                  <TrendingUp size={19} />
                </span>
              </div>

              {allAppointments.length === 0 ? (
                <div className="doctor-chart-empty">
                  <CalendarDays size={23} />
                  <span>
                    {overviewErrors.length
                      ? "Appointment trends could not be loaded."
                      : "No appointment history is available yet."}
                  </span>
                </div>
              ) : (
                <div className="doctor-trend-chart" role="img" aria-label="Appointment counts for the last seven days">
                  {appointmentTrend.map((day) => (
                    <div className="doctor-trend-column" key={day.key}>
                      <span className="doctor-trend-value">{day.value}</span>
                      <div className="doctor-trend-track">
                        <div
                          className="doctor-trend-bar"
                          style={{
                            height: `${Math.max(
                              day.value ? 12 : 4,
                              (day.value / maxTrendValue) * 100
                            )}%`
                          }}
                        />
                      </div>
                      <strong>{day.label}</strong>
                      <small>{day.dateLabel}</small>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="doctor-dashboard-panel doctor-patient-stats-panel">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">PATIENTS</span>
                  <h2>Patients by department</h2>
                  <p>Based on each patient&apos;s latest appointment</p>
                </div>
                <span className="doctor-panel-heading-icon teal">
                  <Users size={19} />
                </span>
              </div>

              {patientDepartmentEntries.length === 0 ? (
                <div className="doctor-chart-empty">
                  <Users size={23} />
                  <span>
                    {overviewErrors.length
                      ? "Patient statistics could not be loaded."
                      : "No assigned patient data is available yet."}
                  </span>
                </div>
              ) : (
                <div className="doctor-department-chart">
                  {patientDepartmentEntries.map(([department, count]) => (
                    <div className="doctor-department-row" key={department}>
                      <div className="doctor-department-label">
                        <span title={department}>{department}</span>
                        <strong>{count}</strong>
                      </div>
                      <div className="doctor-department-track">
                        <div
                          className="doctor-department-bar"
                          style={{
                            width: `${(count / maxDepartmentCount) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="doctor-dashboard-overview-grid">
            <section className="doctor-dashboard-panel doctor-patient-overview">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">CARE TEAM</span>
                  <h2>Patient overview</h2>
                  <p>Recently active patients assigned to you</p>
                </div>
                <button
                  type="button"
                  className="doctor-panel-link"
                  onClick={() => navigate("/doctor/patients")}
                >
                  All patients <ArrowUpRight size={15} />
                </button>
              </div>

              {recentPatients.length === 0 ? (
                <div className="doctor-inline-empty">
                  <UserRound size={20} />
                  <span>
                    {overviewErrors.length
                      ? "Patient overview could not be loaded."
                      : "Assigned patients will appear here."}
                  </span>
                </div>
              ) : (
                <div className="doctor-patient-overview-list">
                  {recentPatients.map((patient) => (
                    <button
                      type="button"
                      className="doctor-patient-overview-row"
                      key={patient._id}
                      onClick={() =>
                        navigate(`/doctor/patient-details/${patient._id}`)
                      }
                    >
                      <span className="doctor-overview-avatar">
                        {(patient.name || "P").trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="doctor-overview-patient-main">
                        <strong>{patient.name || "Patient"}</strong>
                        <small>{patient.patientId || "Patient ID unavailable"}</small>
                      </span>
                      <span className="doctor-overview-patient-meta">
                        <strong>
                          {patient.latestAppointment?.department || "Department —"}
                        </strong>
                        <small>
                          {formatAppointmentDate(
                            patient.latestAppointment?.appointmentDate
                          )}
                        </small>
                      </span>
                      <ChevronRight size={16} className="doctor-overview-chevron" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="doctor-dashboard-panel doctor-recent-activity">
              <div className="doctor-panel-heading">
                <div>
                  <span className="doctor-panel-kicker">UPDATES</span>
                  <h2>Recent activity</h2>
                  <p>Latest appointment records</p>
                </div>
                <span className="doctor-panel-heading-icon teal">
                  <Activity size={19} />
                </span>
              </div>

              {recentActivity.length === 0 ? (
                <div className="doctor-inline-empty">
                  <Activity size={20} />
                  <span>
                    {overviewErrors.length
                      ? "Recent activity could not be loaded."
                      : "New appointment activity will appear here."}
                  </span>
                </div>
              ) : (
                <div className="doctor-activity-list">
                  {recentActivity.map((item) => (
                    <button
                      type="button"
                      className="doctor-activity-row"
                      key={`activity-${item._id}`}
                      onClick={() => {
                        if (item.patient?._id) {
                          navigate(
                            `/doctor/patient-details/${item.patient._id}`
                          );
                        }
                      }}
                      disabled={!item.patient?._id}
                    >
                      <span className="doctor-activity-icon">
                        <CalendarCheck2 size={16} />
                      </span>
                      <span className="doctor-activity-copy">
                        <strong>{item.patient?.name || "Patient appointment"}</strong>
                        <small>
                          {item.patient?.patientId || "Patient ID unavailable"}
                          {item.department ? ` · ${item.department}` : ""}
                        </small>
                      </span>
                      <span className="doctor-activity-meta">
                        <span
                          className={`doctor-appointment-status ${
                            (item.status || "pending")
                              .toLowerCase()
                              .replace(/\s+/g, "-")
                          }`}
                        >
                          {item.status || "Pending"}
                        </span>
                        <small>
                          {formatAppointmentDate(
                            item.createdAt || item.appointmentDate
                          )}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Patient Risk Overview */}
          {stats.riskAssessmentEnabled && (
            <div className="doctor-risk-section">
              <div className="doctor-section-heading">
                <div>
                  <h2>Patient Risk Overview</h2>
                  <p>Risk categories based on available patient assessments</p>
                </div>
                <AlertTriangle size={21} />
              </div>

              <div className="doctor-risk-grid">
                {riskLevels.map((risk) => (
                  <div
                    className={`risk-card ${risk.color}`}
                    key={risk.title}
                  >
                    <div>
                      <span>{risk.title}</span>
                      <strong>{risk.value ?? 0}</strong>
                    </div>
                    <div className="risk-card-indicator"></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Today's Appointments */}
          <div className="doctor-appointments-section">
            <div className="doctor-section-heading">
              <div>
                <h2>Today's Appointments</h2>
                <p>Your scheduled patient appointments</p>
              </div>

              <div className="doctor-appointment-count">
                <CalendarDays size={17} />
                <span>{appointments.length} Appointments</span>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="doctor-empty-state">
                <div className="doctor-empty-icon">
                  <CalendarDays size={28} />
                </div>
                <h3>No appointments scheduled</h3>
                <p>
                  You don't have any appointments scheduled for today.
                </p>
              </div>
            ) : (
              <div className="doctor-appointments-table">
                <div className="doctor-table-header">
                  <span>Patient</span>
                  <span>Patient ID</span>
                  <span>Date</span>
                  <span>Time</span>
                  <span>Department</span>
                  <span>Status</span>
                </div>

                {appointments.map((appointment) => (
                  <div
                    className="doctor-table-row"
                    key={appointment._id}
                    role={appointment.patient?._id ? "button" : undefined}
                    tabIndex={appointment.patient?._id ? 0 : undefined}
                    onClick={() => {
                      if (appointment.patient?._id) {
                        navigate(`/doctor/patient-details/${appointment.patient._id}`);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (
                        appointment.patient?._id &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        navigate(
                          `/doctor/patient-details/${appointment.patient._id}`
                        );
                      }
                    }}
                    style={{
                      cursor: appointment.patient?._id ? "pointer" : "default"
                    }}
                  >
                    <span className="doctor-patient-name">
                      <div className="doctor-patient-avatar">
                        <Users size={16} />
                      </div>
                      {appointment.patient?.name || "Patient"}
                    </span>

                    <span className="doctor-table-patient-id">
                      {appointment.patient?.patientId || "—"}
                    </span>

                    <span>{formatAppointmentDate(appointment.appointmentDate)}</span>

                    <span className="doctor-time-cell">
                      <Clock size={15} />
                      {appointment.timeSlot || "Not specified"}
                    </span>

                    <span>
                      {appointment.department || "—"}
                    </span>

                    <span>
                      <span
                        className={`doctor-appointment-status ${
                          (appointment.status || "pending")
                            .toLowerCase()
                            .replace(/\s+/g, "-")
                        }`}
                      >
                        {appointment.status || "Pending"}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Appointments */}
          <div className="doctor-appointments-section">
            <div className="doctor-section-heading">
              <div>
                <h2>Upcoming Appointments</h2>
                <p>Your upcoming patient consultations</p>
              </div>

              <div className="doctor-appointment-count">
                <Clock size={17} />
                <span>{upcomingAppointments.length} Upcoming</span>
              </div>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="doctor-empty-state">
                <div className="doctor-empty-icon">
                  <CalendarDays size={28} />
                </div>
                <h3>No upcoming appointments</h3>
                <p>
                  You don't have any upcoming appointments scheduled.
                </p>
              </div>
            ) : (
              <div className="doctor-appointments-table">
                <div className="doctor-table-header">
                  <span>Patient</span>
                  <span>Patient ID</span>
                  <span>Date</span>
                  <span>Time</span>
                  <span>Department</span>
                  <span>Status</span>
                </div>

                {upcomingAppointments.map((appointment) => (
                  <div
                    className="doctor-table-row"
                    key={`upcoming-${appointment._id}`}
                    role={appointment.patient?._id ? "button" : undefined}
                    tabIndex={appointment.patient?._id ? 0 : undefined}
                    onClick={() => {
                      if (appointment.patient?._id) {
                        navigate(`/doctor/patient-details/${appointment.patient._id}`);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (
                        appointment.patient?._id &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        navigate(
                          `/doctor/patient-details/${appointment.patient._id}`
                        );
                      }
                    }}
                    style={{
                      cursor: appointment.patient?._id ? "pointer" : "default"
                    }}
                  >
                    <span className="doctor-patient-name">
                      <div className="doctor-patient-avatar">
                        <Users size={16} />
                      </div>
                      {appointment.patient?.name || "Patient"}
                    </span>

                    <span className="doctor-table-patient-id">
                      {appointment.patient?.patientId || "—"}
                    </span>

                    <span>{formatAppointmentDate(appointment.appointmentDate)}</span>

                    <span className="doctor-time-cell">
                      <Clock size={15} />
                      {appointment.timeSlot || "Not specified"}
                    </span>

                    <span>
                      {appointment.department || "—"}
                    </span>

                    <span>
                      <span
                        className={`doctor-appointment-status ${
                          (appointment.status || "pending")
                            .toLowerCase()
                            .replace(/\s+/g, "-")
                        }`}
                      >
                        {appointment.status || "Pending"}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dashboard Footer */}
          <div className="doctor-dashboard-footer">
            <CheckCircle2 size={17} />
            <span>
              Dashboard information is loaded from your CareConnect records.
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default DoctorDashboard;
