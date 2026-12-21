import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Clock,
  Eye,
  FileText,
  FileUp,
  FolderHeart,
  HeartPulse,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import {
  aiApi,
  appointmentsApi,
  healthRecordsApi,
  healthTrackingApi,
  notificationsApi,
  reportsApi
} from "../services/api";
import {
  AnimatedCounter,
  EmptyState,
  ErrorBanner,
  SkeletonDashboard,
  StatusBadge
} from "../components/common/StateViews";
import AppointmentDetailsModal from "../components/common/AppointmentDetailsModal";
import {
  formatFileSize,
  formatRelativeTime,
  formatShortDate,
  getApiErrorMessage,
  isUpcomingAppointment
} from "../utils/formatters";
import "./DashboardPage.css";

function DashboardPage() {
  const navigate = useNavigate();
  const { patient } = useOutletContext();

  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [healthRecord, setHealthRecord] = useState(null);
  const [trackingEntries, setTrackingEntries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [assessments, setAssessments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    const [aptRes, repRes, recRes, trackRes, notifRes, assessRes] =
      await Promise.all([
        appointmentsApi.getMyAppointments(),
        reportsApi.getMyReports(),
        healthRecordsApi.getHealthRecord(),
        healthTrackingApi.getHealthHistory(),
        notificationsApi.getMyNotifications(),
        aiApi.getMyAssessments().catch(() => ({ data: { assessments: [] } }))
      ]);

    return {
      appointments: aptRes.data.appointments || [],
      reports: repRes.data.reports || [],
      healthRecord: recRes.data.record || null,
      trackingEntries: trackRes.data.entries || [],
      notifications: notifRes.data.notifications || [],
      assessments: assessRes.data.assessments || []
    };
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchDashboardData();
      setAppointments(data.appointments);
      setReports(data.reports);
      setHealthRecord(data.healthRecord);
      setTrackingEntries(data.trackingEntries);
      setNotifications(data.notifications);
      setAssessments(data.assessments);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your dashboard overview."));
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;
    fetchDashboardData()
      .then((data) => {
        if (!active) return;
        setAppointments(data.appointments);
        setReports(data.reports);
        setHealthRecord(data.healthRecord);
        setTrackingEntries(data.trackingEntries);
        setNotifications(data.notifications);
        setAssessments(data.assessments);
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load your dashboard overview."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboardData]);

  const upcomingAppointments = useMemo(
    () => appointments.filter(isUpcomingAppointment),
    [appointments]
  );

  const completedAppointments = useMemo(
    () => appointments.filter((apt) => apt.status === "Completed"),
    [appointments]
  );

  const recentAppointments = useMemo(
    () =>
      [...appointments]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3),
    [appointments]
  );

  const latestVitals = trackingEntries[0] || null;

  const hasHealthRecordDetails = useMemo(() => {
    if (!healthRecord) return false;
    return Boolean(
      healthRecord.bloodGroup ||
        healthRecord.allergies?.length ||
        healthRecord.conditions?.length ||
        healthRecord.medications?.length ||
        healthRecord.surgeries?.length ||
        healthRecord.familyHistory ||
        healthRecord.additionalNotes
    );
  }, [healthRecord]);

  const recentActivities = useMemo(() => {
    const items = [];

    appointments.forEach((apt) => {
      if (apt.createdAt) {
        items.push({
          id: `apt-${apt._id}`,
          icon: CalendarPlus,
          tone: "violet",
          title: `Appointment ${apt.appointmentId} (${apt.status})`,
          description: `${apt.doctor?.name || "Doctor"} · ${apt.department} at ${apt.hospital}`,
          timestamp: apt.createdAt,
          path: isUpcomingAppointment(apt)
            ? "/upcoming-appointments"
            : "/appointment-history"
        });
      }
    });

    reports.forEach((rep) => {
      items.push({
        id: `rep-${rep._id}`,
        icon: FileUp,
        tone: "cyan",
        title: "Uploaded medical report",
        description: `${rep.originalName} (${formatFileSize(rep.fileSize)})`,
        timestamp: rep.createdAt,
        path: "/medical-reports"
      });
    });

    trackingEntries.forEach((entry) => {
      const parts = [];
      if (entry.weight != null) parts.push(`${entry.weight} kg`);
      if (entry.systolicBP != null && entry.diastolicBP != null) {
        parts.push(`BP ${entry.systolicBP}/${entry.diastolicBP}`);
      }
      if (entry.heartRate != null) parts.push(`${entry.heartRate} BPM`);
      if (entry.bloodSugar != null) parts.push(`Sugar ${entry.bloodSugar} mg/dL`);

      items.push({
        id: `track-${entry._id}`,
        icon: Activity,
        tone: "green",
        title: "Logged health vitals",
        description: parts.length ? parts.join(" · ") : "Health measurement entry",
        timestamp: entry.recordedAt || entry.createdAt,
        path: "/health-tracking"
      });
    });

    if (hasHealthRecordDetails && healthRecord?.updatedAt) {
      items.push({
        id: `hr-${healthRecord._id}`,
        icon: FolderHeart,
        tone: "violet",
        title: "Updated personal health record",
        description: healthRecord.bloodGroup
          ? `Blood Group: ${healthRecord.bloodGroup}`
          : "Medical history profile saved",
        timestamp: healthRecord.updatedAt,
        path: "/health-records"
      });
    }

    notifications.slice(0, 5).forEach((notif) => {
      items.push({
        id: `notif-${notif._id}`,
        icon: Bell,
        tone: "cyan",
        title: notif.title,
        description: notif.message,
        timestamp: notif.createdAt,
        path: "/notifications"
      });
    });

    assessments.slice(0, 4).forEach((item) => {
      items.push({
        id: `assess-${item._id}`,
        icon: Sparkles,
        tone: "violet",
        title: `Submitted Symptom Assessment (${item.assessmentId})`,
        description: `${item.department} · ${
          item.selectedSymptoms?.length
            ? item.selectedSymptoms.join(", ")
            : item.description
        }`,
        timestamp: item.createdAt,
        path: "/book-appointment"
      });
    });

    return items
      .filter((item) => item.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);
  }, [
    appointments,
    reports,
    trackingEntries,
    healthRecord,
    hasHealthRecordDetails,
    notifications,
    assessments
  ]);

  if (loading) {
    return <SkeletonDashboard />;
  }

  const statCards = [
    {
      label: "Total Appointments",
      value: appointments.length,
      icon: CalendarDays,
      accent: "violet",
      helper: "All scheduled & past visits"
    },
    {
      label: "Upcoming Appointments",
      value: upcomingAppointments.length,
      icon: CalendarClock,
      accent: "cyan",
      helper: "Pending or confirmed visits"
    },
    {
      label: "Completed Appointments",
      value: completedAppointments.length,
      icon: CalendarCheck2,
      accent: "green",
      helper: "Completed consultations"
    },
    {
      label: "Medical Reports",
      value: reports.length,
      icon: FileText,
      accent: "blue",
      helper: "Uploaded health documents"
    }
  ];

  const quickActions = [
    {
      title: "Book Appointment",
      description: "Book with hospital, department, symptom intake & voice input.",
      icon: CalendarPlus,
      accent: "violet",
      path: "/book-appointment"
    },
    {
      title: "Upcoming Appointments",
      description: "View, reschedule, or manage your scheduled consultations.",
      icon: CalendarClock,
      accent: "blue",
      path: "/upcoming-appointments"
    },
    {
      title: "Upload Medical Report",
      description: "Securely store, preview, and download lab documents.",
      icon: FileUp,
      accent: "cyan",
      path: "/medical-reports"
    },
    {
      title: "Health Tracking",
      description: "Log blood pressure, weight, heart rate, and blood sugar.",
      icon: Activity,
      accent: "green",
      path: "/health-tracking"
    }
  ];

  return (
    <div className="cc-page cc-dashboard-page">
      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {/* Gradient Hero Banner */}
      <section className="cc-hero-banner">
        <div className="cc-hero-orb-1" aria-hidden="true" />
        <div className="cc-hero-orb-2" aria-hidden="true" />

        <div className="cc-hero-copy">
          <span className="cc-hero-pill">
            <ShieldCheck size={14} />
            Patient ID: {patient?.patientId || "—"}
          </span>
          <h1>Your Health, Our Priority.</h1>
          <p>
            Manage appointments, vitals, medical reports, and AI-assisted
            symptom intake from one intelligent CareConnect workspace.
          </p>
          <div className="cc-hero-actions">
            <button
              type="button"
              className="cc-btn cc-hero-btn-primary"
              onClick={() => navigate("/book-appointment")}
            >
              <CalendarPlus size={16} />
              Book Appointment
            </button>
            <button
              type="button"
              className="cc-btn cc-hero-btn-glass"
              onClick={() => navigate("/upcoming-appointments")}
            >
              <CalendarClock size={16} />
              Upcoming Appointments
            </button>
            <button
              type="button"
              className="cc-btn cc-hero-btn-glass"
              onClick={() => navigate("/profile")}
            >
              My Health Profile
            </button>
          </div>
        </div>

        <div className="cc-hero-side-card" aria-hidden="true">
          <div className="cc-hero-pulse-ring">
            <HeartPulse size={34} />
          </div>
          <div className="cc-hero-side-meta">
            <span>CareConnect Smart Portal</span>
            <strong>{upcomingAppointments.length} Active Upcoming</strong>
            <small>{reports.length} Stored Reports · {trackingEntries.length} Vitals Logs</small>
          </div>
        </div>
      </section>

      {/* Animated Statistics Cards */}
      <section className="cc-stats-grid" aria-label="Dashboard statistics">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              className="cc-card cc-card-gradient-hover cc-stat-card"
              key={stat.label}
            >
              <div className="cc-stat-top">
                <span className="cc-stat-label">{stat.label}</span>
                <div className={`cc-stat-icon cc-accent-${stat.accent}`}>
                  <Icon size={19} />
                </div>
              </div>
              <div className="cc-stat-value">
                <AnimatedCounter value={stat.value} />
              </div>
              <p className="cc-stat-helper">{stat.helper}</p>
            </div>
          );
        })}
      </section>

      {/* Upcoming Appointments */}
      <section className="cc-card cc-section-card">
        <div className="cc-section-header">
          <div>
            <h2>Upcoming Appointments</h2>
            <p>Your scheduled consultations synced from MongoDB.</p>
          </div>
          <button
            type="button"
            className="cc-btn cc-btn-soft cc-btn-sm"
            onClick={() => navigate("/upcoming-appointments")}
          >
            View All
            <ArrowRight size={14} />
          </button>
        </div>

        {upcomingAppointments.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description="You currently have no upcoming appointments scheduled."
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
                {upcomingAppointments.slice(0, 5).map((apt) => (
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
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick Actions">
        <div className="cc-section-header compact">
          <div>
            <h2>Quick Actions</h2>
            <p>Jump directly to essential CareConnect workflows.</p>
          </div>
        </div>

        <div className="cc-quick-grid">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                type="button"
                key={action.title}
                className="cc-card cc-card-gradient-hover cc-quick-card"
                onClick={() => navigate(action.path)}
              >
                <div className={`cc-quick-icon cc-accent-${action.accent}`}>
                  <Icon size={20} />
                </div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
                <span className="cc-quick-link">
                  Open <ArrowRight size={14} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Health Overview & Recent Activity */}
      <div className="cc-dashboard-split">
        <section className="cc-card cc-section-card">
          <div className="cc-section-header">
            <div>
              <h2>Health Summary</h2>
              <p>Live overview from your saved health records, vitals, and reports.</p>
            </div>
            <button
              type="button"
              className="cc-btn cc-btn-soft cc-btn-sm"
              onClick={() => navigate("/health-records")}
            >
              Manage Records
            </button>
          </div>

          <div className="cc-overview-blocks">
            <div className="cc-overview-box">
              <div className="cc-overview-box-head">
                <span>
                  <HeartPulse size={16} />
                  Latest Health Record &amp; Vitals
                </span>
                <button
                  type="button"
                  className="cc-text-link"
                  onClick={() => navigate("/health-tracking")}
                >
                  Track Vitals
                </button>
              </div>

              {!hasHealthRecordDetails && !latestVitals ? (
                <p className="cc-overview-empty">
                  No health record details or vitals saved yet. Add your blood
                  group, allergies, or vitals to see them here.
                </p>
              ) : (
                <div className="cc-overview-kv-grid">
                  <div>
                    <span>Blood Group</span>
                    <strong>{healthRecord?.bloodGroup || "Not set"}</strong>
                  </div>
                  <div>
                    <span>Allergies</span>
                    <strong>
                      {healthRecord?.allergies?.length
                        ? healthRecord.allergies.map((a) => a.name).join(", ")
                        : "None listed"}
                    </strong>
                  </div>
                  <div>
                    <span>Conditions</span>
                    <strong>
                      {healthRecord?.conditions?.length
                        ? healthRecord.conditions.map((c) => c.name).join(", ")
                        : "None listed"}
                    </strong>
                  </div>
                  <div>
                    <span>Medications</span>
                    <strong>
                      {healthRecord?.medications?.length
                        ? healthRecord.medications.map((m) => m.name).join(", ")
                        : "None listed"}
                    </strong>
                  </div>
                  {latestVitals && (
                    <>
                      <div>
                        <span>Latest Blood Pressure</span>
                        <strong>
                          {latestVitals.systolicBP != null &&
                          latestVitals.diastolicBP != null
                            ? `${latestVitals.systolicBP}/${latestVitals.diastolicBP} mmHg`
                            : "—"}
                        </strong>
                      </div>
                      <div>
                        <span>Latest Heart Rate / Weight</span>
                        <strong>
                          {latestVitals.heartRate != null
                            ? `${latestVitals.heartRate} BPM`
                            : "—"}
                          {latestVitals.weight != null
                            ? ` · ${latestVitals.weight} kg`
                            : ""}
                        </strong>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="cc-overview-box">
              <div className="cc-overview-box-head">
                <span>
                  <FileText size={16} />
                  Recent Medical Reports
                </span>
                <button
                  type="button"
                  className="cc-text-link"
                  onClick={() => navigate("/medical-reports")}
                >
                  View all
                </button>
              </div>

              {reports.length === 0 ? (
                <p className="cc-overview-empty">
                  No medical reports uploaded yet.
                </p>
              ) : (
                <ul className="cc-mini-list">
                  {reports.slice(0, 3).map((rep) => (
                    <li key={rep._id}>
                      <div>
                        <strong>{rep.originalName}</strong>
                        <span>
                          {formatFileSize(rep.fileSize)} ·{" "}
                          {formatShortDate(rep.createdAt)}
                        </span>
                      </div>
                      <span className="cc-badge cc-badge-cyan">
                        {rep.mimeType?.includes("pdf") ? "PDF" : "Image"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="cc-overview-box">
              <div className="cc-overview-box-head">
                <span>
                  <CalendarDays size={16} />
                  Recent Appointments
                </span>
                <button
                  type="button"
                  className="cc-text-link"
                  onClick={() => navigate("/appointment-history")}
                >
                  History
                </button>
              </div>

              {recentAppointments.length === 0 ? (
                <p className="cc-overview-empty">
                  No appointment activity recorded yet.
                </p>
              ) : (
                <ul className="cc-mini-list">
                  {recentAppointments.map((apt) => (
                    <li key={apt._id}>
                      <div>
                        <strong>
                          {apt.doctor?.name || apt.department} ({apt.appointmentId})
                        </strong>
                        <span>
                          {apt.hospital} · {formatShortDate(apt.appointmentDate)}{" "}
                          at {apt.timeSlot}
                        </span>
                      </div>
                      <StatusBadge status={apt.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section className="cc-card cc-section-card">
          <div className="cc-section-header">
            <div>
              <h2>Recent Activity</h2>
              
            </div>
          </div>

          {recentActivities.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Actions such as booking appointments, uploading reports, or logging vitals will appear here."
            />
          ) : (
            <ol className="cc-timeline">
              {recentActivities.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className="cc-timeline-item">
                    <div className={`cc-timeline-dot cc-accent-${item.tone}`}>
                      <Icon size={14} />
                    </div>
                    <div className="cc-timeline-body">
                      <div className="cc-timeline-top">
                        <button
                          type="button"
                          className="cc-timeline-title"
                          onClick={() => navigate(item.path)}
                        >
                          {item.title}
                        </button>
                        <span className="cc-timeline-time">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>
                      <p className="cc-timeline-desc">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      <AppointmentDetailsModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />
    </div>
  );
}

export default DashboardPage;
