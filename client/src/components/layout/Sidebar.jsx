import { NavLink } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Cross,
  LogOut,
  X
} from "lucide-react";
import { NAV_SECTIONS } from "./navigation";
import { getInitials } from "../../utils/formatters";
import "./Sidebar.css";

function Sidebar({
  patient,
  unreadCount,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onLogout
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="cc-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`cc-sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
        aria-label="Patient Portal Navigation"
      >
        <div className="cc-sidebar-top">
          <div className="cc-brand">
            <div className="cc-brand-mark" aria-hidden="true">
              <Cross size={18} strokeWidth={2.5} />
            </div>
            {!collapsed && (
              <div className="cc-brand-text">
                <span className="cc-brand-name">CareConnect</span>
                <span className="cc-brand-tagline">Your Health Companion</span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="cc-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          <button
            type="button"
            className="cc-mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="cc-sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div className="cc-nav-section" key={section.title}>
              {!collapsed && (
                <p className="cc-nav-section-title">{section.title}</p>
              )}
              <div className="cc-nav-list">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isNotifications = item.path === "/notifications";

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `cc-nav-item ${isActive ? "active" : ""}`
                      }
                    >
                      <span className="cc-nav-icon">
                        <Icon size={18} strokeWidth={1.9} />
                      </span>

                      {!collapsed && (
                        <span className="cc-nav-label">{item.label}</span>
                      )}

                      {isNotifications && unreadCount > 0 && (
                        <span
                          className={`cc-nav-badge ${
                            collapsed ? "compact" : ""
                          }`}
                        >
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="cc-sidebar-footer">
          <div className="cc-sidebar-patient" title={patient?.name || "Patient"}>
            <div className="cc-sidebar-avatar">
              {getInitials(patient?.name)}
            </div>
            {!collapsed && (
              <div className="cc-sidebar-patient-meta">
                <span className="cc-sidebar-patient-name">
                  {patient?.name || "Patient"}
                </span>
                <span className="cc-sidebar-patient-id">
                  {patient?.patientId || "—"}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="cc-logout-btn"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut size={17} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
