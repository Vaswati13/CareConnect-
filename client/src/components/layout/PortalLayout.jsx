import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";
import {
  appointmentsApi,
  notificationsApi,
  reportsApi
} from "../../services/api";
import "./PortalLayout.css";

function PortalLayout({ patient, onPatientUpdated, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchRecords, setSearchRecords] = useState([]);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsApi.getMyNotifications();
      setUnreadCount(response.data.unreadCount || 0);
    } catch {
      // Keep existing unread count silently
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadHeaderData = async () => {
      try {
        const [notifRes, aptRes, repRes] = await Promise.allSettled([
          notificationsApi.getMyNotifications(),
          appointmentsApi.getMyAppointments(),
          reportsApi.getMyReports()
        ]);

        if (!active) return;

        if (notifRes.status === "fulfilled") {
          setUnreadCount(notifRes.value.data.unreadCount || 0);
        }

        const records = [];
        if (aptRes.status === "fulfilled") {
          const apts = aptRes.value.data.appointments || [];
          apts.forEach((apt) => {
            records.push({
              id: `apt-${apt._id}`,
              title: `${apt.appointmentId} · ${apt.doctor?.name || apt.department}`,
              subtitle: `Appointment · ${apt.hospital} (${apt.status})`,
              path:
                apt.status === "Completed" || apt.status === "Cancelled"
                  ? "/appointment-history"
                  : "/upcoming-appointments"
            });
          });
        }

        if (repRes.status === "fulfilled") {
          const reps = repRes.value.data.reports || [];
          reps.forEach((rep) => {
            records.push({
              id: `rep-${rep._id}`,
              title: rep.originalName,
              subtitle: "Medical Report",
              path: "/medical-reports"
            });
          });
        }

        setSearchRecords(records);
      } catch {
        // Non-critical header prefetch
      }
    };

    loadHeaderData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={`cc-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="cc-ambient-orbs" aria-hidden="true">
        <span className="cc-orb cc-orb-1" />
        <span className="cc-orb cc-orb-2" />
      </div>

      <Sidebar
        patient={patient}
        unreadCount={unreadCount}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={onLogout}
      />

      <div className="cc-main-wrapper">
        <TopHeader
          patient={patient}
          unreadCount={unreadCount}
          searchRecords={searchRecords}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onLogout={onLogout}
        />

        <main className="cc-main-content">
          <Outlet
            context={{
              patient,
              onPatientUpdated,
              unreadCount,
              refreshUnreadCount,
              onLogout
            }}
          />
        </main>
      </div>
    </div>
  );
}

export default PortalLayout;
