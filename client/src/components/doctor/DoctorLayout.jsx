import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  FileText,
  Stethoscope,
  Share2,
  Bell,
  UserRound,
  Settings,
  LogOut,
  HeartPulse,
  Menu,
  X,
  Check,
  CheckCheck,
  ChevronDown,
  RefreshCw,
  Building2,
  Ticket,
  XCircle,
  Info
} from "lucide-react";

import {
  doctorAuthApi,
  doctorNotificationsApi
} from "../../services/api";
import "./DoctorLayout.css";
import "./DoctorTheme.css";

function getStoredDoctor() {
  try {
    const raw = localStorage.getItem("doctorUser");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "DR";
  const cleaned = name.replace(/^dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function formatNotifTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getNotifIcon(type) {
  switch (type) {
    case "Appointment":
      return CalendarDays;
    case "Queue":
      return Ticket;
    case "Cancellation":
      return XCircle;
    case "Referral":
      return Share2;
    default:
      return Info;
  }
}

const ROUTE_META = [
  {
    match: (path) => path === "/doctor/dashboard",
    title: "Doctor Dashboard",
    subtitle: "Clinical overview, daily schedule & active patients"
  },
  {
    match: (path) => path === "/doctor/patients",
    title: "My Patients",
    subtitle: "Directory of patients assigned to your care"
  },
  {
    match: (path) => path.startsWith("/doctor/patient-details"),
    title: "Patient Details",
    subtitle: "Complete medical profile, reports, vitals, prescriptions & referrals"
  },
  {
    match: (path) => path === "/doctor/appointments",
    title: "Appointments",
    subtitle: "View and track your patient consultations"
  },
  {
    match: (path) => path === "/doctor/reports",
    title: "Report Analysis",
    subtitle: "Review and download uploaded patient medical reports"
  },
  {
    match: (path) => path === "/doctor/queue",
    title: "Queue Management",
    subtitle: "Live check-in tokens and consultation progression"
  },
  {
    match: (path) => path === "/doctor/referrals",
    title: "Referral Management",
    subtitle: "Outgoing and incoming inter-departmental patient referrals"
  },
  {
    match: (path) => path === "/doctor/profile",
    title: "My Profile",
    subtitle: "Professional credentials and hospital details"
  },
  {
    match: (path) => path === "/doctor/settings",
    title: "Schedule & Settings",
    subtitle: "Manage availability status, working days and time slots"
  }
];

function DoctorLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [doctor, setDoctor] = useState(() => getStoredDoctor());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Notifications state
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifUpdating, setNotifUpdating] = useState(false);
  const [notifError, setNotifError] = useState("");

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const mainContentRef = useRef(null);

  const refreshDoctorProfile = useCallback(async () => {
    try {
      const response = await doctorAuthApi.getProfile();
      if (response.data?.doctor) {
        setDoctor(response.data.doctor);
        localStorage.setItem("doctorUser", JSON.stringify(response.data.doctor));
      }
    } catch {
      setDoctor(getStoredDoctor());
    }
  }, []);

  const fetchNotifications = useCallback(async (showSpinner = false) => {
    try {
      if (showSpinner) setNotifLoading(true);
      setNotifError("");
      const response = await doctorNotificationsApi.getNotifications();
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch (err) {
      setNotifError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      if (showSpinner) setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDoctorProfile();
    fetchNotifications(true);

    const intervalId = setInterval(() => {
      fetchNotifications(false);
    }, 30000);

    const handleFocus = () => {
      fetchNotifications(false);
    };

    const handleDoctorUpdate = () => {
      setDoctor(getStoredDoctor());
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("doctorUserUpdated", handleDoctorUpdate);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("doctorUserUpdated", handleDoctorUpdate);
    };
  }, [refreshDoctorProfile, fetchNotifications]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll main content to top and close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [location.pathname]);

  const handleToggleNotif = () => {
    setProfileOpen(false);
    setNotifOpen((prev) => {
      const next = !prev;
      if (next) {
        fetchNotifications(notifications.length === 0);
      }
      return next;
    });
  };

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      setNotifUpdating(true);
      await doctorNotificationsApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setNotifError(
        err.response?.data?.message || "Unable to mark notification as read."
      );
    } finally {
      setNotifUpdating(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setNotifUpdating(true);
      await doctorNotificationsApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      setNotifError(
        err.response?.data?.message || "Unable to mark all notifications as read."
      );
    } finally {
      setNotifUpdating(false);
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await handleMarkAsRead(item._id);
    }
    if (item.link) {
      setNotifOpen(false);
      navigate(item.link);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("doctorToken");
    localStorage.removeItem("doctorUser");
    navigate("/doctor/login", { replace: true });
  };

  const currentMeta = useMemo(() => {
    return (
      ROUTE_META.find((item) => item.match(location.pathname)) || {
        title: "Doctor Portal",
        subtitle: "CareConnect Healthcare Management"
      }
    );
  }, [location.pathname]);

  const menuItems = [
    { name: "Dashboard", path: "/doctor/dashboard", icon: LayoutDashboard },
    { name: "My Patients", path: "/doctor/patients", icon: Users },
    { name: "Appointments", path: "/doctor/appointments", icon: CalendarDays },
    { name: "Patient Details", path: "/doctor/patient-details", icon: ClipboardList },
    { name: "Report Analysis", path: "/doctor/reports", icon: FileText },
    { name: "Queue Management", path: "/doctor/queue", icon: Stethoscope },
    { name: "Referrals", path: "/doctor/referrals", icon: Share2 },
    { name: "My Profile", path: "/doctor/profile", icon: UserRound },
    { name: "Settings", path: "/doctor/settings", icon: Settings }
  ];

  const doctorInitials = getInitials(doctor?.name);

  return (
    <div className="doctor-layout">
      {mobileMenuOpen && (
        <div
          className="doctor-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`doctor-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}
        aria-label="Doctor Portal Navigation"
      >
        <div className="doctor-sidebar-brand">
          <div className="doctor-brand-icon">
            <HeartPulse size={24} />
          </div>
          <div className="doctor-brand-text">
            <h2>CareConnect</h2>
            <span>Doctor Portal</span>
          </div>
          <button
            type="button"
            className="doctor-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="doctor-sidebar-user">
          <div className="doctor-avatar">
            <Stethoscope size={21} />
          </div>
          <div className="doctor-sidebar-user-meta">
            <h3>{doctor.name || "Doctor"}</h3>
            <p>{doctor.doctorId || "Doctor ID"}</p>
          </div>
        </div>

        <nav className="doctor-sidebar-nav">
          <p className="doctor-menu-heading">MAIN MENU</p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/doctor/dashboard"}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  isActive ? "doctor-nav-link active" : "doctor-nav-link"
                }
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="doctor-sidebar-footer">
          <button
            type="button"
            className="doctor-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="doctor-main-wrapper">
        <header className="doctor-topbar">
          <div className="doctor-topbar-left">
            <button
              type="button"
              className="doctor-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div className="doctor-topbar-heading">
              <h3>{currentMeta.title}</h3>
              <p>{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="doctor-topbar-right">
            {doctor.hospital && (
              <div
                className="doctor-topbar-hospital"
                title={`${doctor.department || ""} · ${doctor.hospital}`}
              >
                <Building2 size={14} />
                <span>
                  {doctor.department ? `${doctor.department} · ` : ""}
                  {doctor.hospital}
                </span>
              </div>
            )}

            {/* Notification Bell & Dropdown */}
            <div className="doctor-notif-wrap" ref={notifRef}>
              <button
                type="button"
                className={`doctor-bell-btn ${notifOpen ? "active" : ""}`}
                onClick={handleToggleNotif}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                title="Notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="doctor-bell-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="doctor-notif-dropdown"
                  role="dialog"
                  aria-label="Doctor Notifications"
                >
                  <div className="doctor-notif-dropdown-header">
                    <div>
                      <h4>Notifications</h4>
                      <span>
                        {unreadCount > 0
                          ? `${unreadCount} unread`
                          : "All caught up"}
                      </span>
                    </div>

                    <div className="doctor-notif-header-actions">
                      <button
                        type="button"
                        className="doctor-notif-icon-action"
                        onClick={() => fetchNotifications(true)}
                        title="Refresh notifications"
                        disabled={notifLoading}
                      >
                        <RefreshCw
                          size={14}
                          className={notifLoading ? "doctor-notif-spin" : ""}
                        />
                      </button>

                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="doctor-notif-mark-all"
                          onClick={handleMarkAllAsRead}
                          disabled={notifUpdating}
                        >
                          <CheckCheck size={14} />
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  {notifError && (
                    <div className="doctor-notif-error">{notifError}</div>
                  )}

                  <div className="doctor-notif-list">
                    {notifLoading ? (
                      <div className="doctor-notif-empty">
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="doctor-notif-empty">
                        <Bell size={26} />
                        <strong>No notifications yet</strong>
                        <p>
                          New appointments, queue check-ins, and referrals will
                          appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((item) => {
                        const TypeIcon = getNotifIcon(item.type);
                        return (
                          <div
                            key={item._id}
                            className={`doctor-notif-item ${
                              item.isRead ? "read" : "unread"
                            } ${item.link ? "clickable" : ""}`}
                            onClick={() => handleNotificationClick(item)}
                          >
                            <div className="doctor-notif-item-icon">
                              <TypeIcon size={16} />
                            </div>

                            <div className="doctor-notif-item-body">
                              <div className="doctor-notif-item-top">
                                <strong>{item.title}</strong>
                                <span
                                  className={`doctor-notif-status ${
                                    item.isRead ? "read" : "unread"
                                  }`}
                                >
                                  {item.isRead ? "Read" : "Unread"}
                                </span>
                              </div>
                              <p>{item.message}</p>
                              <div className="doctor-notif-item-footer">
                                <small>{formatNotifTime(item.createdAt)}</small>
                                {!item.isRead && (
                                  <button
                                    type="button"
                                    className="doctor-notif-read-btn"
                                    disabled={notifUpdating}
                                    onClick={(e) =>
                                      handleMarkAsRead(item._id, e)
                                    }
                                  >
                                    <Check size={12} />
                                    Mark read
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Doctor Profile Menu */}
            <div className="doctor-profile-wrap" ref={profileRef}>
              <button
                type="button"
                className="doctor-profile-trigger"
                onClick={() => {
                  setNotifOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <span className="doctor-topbar-avatar">{doctorInitials}</span>
                <span className="doctor-topbar-profile-info">
                  <strong>{doctor.name || "Doctor"}</strong>
                  <span>{doctor.specialization || doctor.doctorId || "Doctor"}</span>
                </span>
                <ChevronDown size={15} className="doctor-profile-chevron" />
              </button>

              {profileOpen && (
                <div className="doctor-profile-dropdown" role="menu">
                  <div className="doctor-profile-dropdown-head">
                    <strong>{doctor.name || "Doctor"}</strong>
                    <span>{doctor.doctorId || ""}</span>
                    {doctor.email && <small>{doctor.email}</small>}
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    className="doctor-dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/doctor/profile");
                    }}
                  >
                    <UserRound size={15} />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    className="doctor-dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/doctor/settings");
                    }}
                  >
                    <Settings size={15} />
                    <span>Schedule &amp; Settings</span>
                  </button>

                  <div className="doctor-dropdown-divider" />

                  <button
                    type="button"
                    role="menuitem"
                    className="doctor-dropdown-item danger"
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="doctor-main-content" ref={mainContentRef}>
          <Outlet
            context={{
              doctor,
              refreshDoctorProfile,
              refreshNotifications: () => fetchNotifications(false)
            }}
          />
        </main>
      </div>
    </div>
  );
}

export default DoctorLayout;
