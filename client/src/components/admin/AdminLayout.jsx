import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X
} from "lucide-react";
import { adminAuthApi } from "../../services/api";
import "../../pages/admin/adminTheme.css";
import "./AdminLayout.css";

const MENU_ITEMS = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Patients", path: "/admin/patients", icon: Users },
  { name: "Doctors", path: "/admin/doctors", icon: Stethoscope },
  { name: "Hospitals", path: "/admin/hospitals", icon: Building2 },
  { name: "Appointments", path: "/admin/appointments", icon: CalendarDays },
  { name: "Settings", path: "/admin/settings", icon: Settings }
];

const PAGE_META = {
  "/admin/dashboard": {
    title: "Admin Dashboard",
    subtitle: "CareConnect Management System"
  },
  "/admin/patients": {
    title: "Patients Management",
    subtitle: "Registered patient records & preferences"
  },
  "/admin/doctors": {
    title: "Doctors Management",
    subtitle: "Medical specialists & availability overview"
  },
  "/admin/hospitals": {
    title: "Hospitals Management",
    subtitle: "CareConnect hospital network directory"
  },
  "/admin/appointments": {
    title: "Appointments Management",
    subtitle: "Scheduling, queue & status operations"
  },
  "/admin/settings": {
    title: "Account Settings",
    subtitle: "Administrator profile & security preferences"
  }
};

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [admin, setAdmin] = useState(() => {
    try {
      const cached = localStorage.getItem("adminUser");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchAdminProfile = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login", { replace: true });
        return;
      }

      try {
        const response = await adminAuthApi.getProfile();
        const data = response.data;

        if (!data.success) {
          throw new Error(data.message || "Unable to verify admin");
        }

        if (active) {
          setAdmin(data.admin);
          localStorage.setItem("adminUser", JSON.stringify(data.admin));
        }
      } catch (err) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to verify admin"
          );
          navigate("/admin/login", { replace: true });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAdminProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin/login", { replace: true });
  };

  const currentMeta = useMemo(() => {
    return (
      PAGE_META[location.pathname] || {
        title: "Admin Portal",
        subtitle: "CareConnect Management System"
      }
    );
  }, [location.pathname]);

  const adminInitial = admin?.name?.charAt(0)?.toUpperCase() || "A";

  if (loading && !admin) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-spinner" />
        <span>Loading Admin Portal...</span>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-spinner" />
        <span>{error || "Verifying admin..."}</span>
      </div>
    );
  }

  return (
    <div className="admin-theme-scope admin-layout-shell">
      <div className="admin-layout-bg-shapes" aria-hidden="true">
        <span className="admin-bg-orb admin-bg-orb-1" />
        <span className="admin-bg-orb admin-bg-orb-2" />
        <span className="admin-bg-orb admin-bg-orb-3" />
      </div>

      <aside
        className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
        aria-label="Admin Navigation"
      >
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h2>CareConnect</h2>
            <span>Admin Portal</span>
          </div>

          <button
            type="button"
            className="admin-close-menu"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-nav">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `admin-nav-item ${isActive ? "active" : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="admin-nav-item-icon">
                      <Icon size={19} />
                    </span>
                    <span>{item.name}</span>
                    {isActive && <span className="admin-nav-active-dot" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-profile" title={admin.email || admin.name}>
            <div className="admin-sidebar-avatar">{adminInitial}</div>
            <div className="admin-sidebar-profile-meta">
              <strong>{admin.name}</strong>
              <span>{admin.email || "Administrator"}</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="admin-layout-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <h3>{currentMeta.title}</h3>
              <p>{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-topbar-pill">
              <span className="admin-topbar-pill-dot" />
              <span>System Active</span>
            </div>

            <button
              type="button"
              className="admin-profile"
              onClick={() => navigate("/admin/settings")}
              title="Account Settings"
            >
              <div className="admin-avatar">{adminInitial}</div>

              <div>
                <strong>{admin.name}</strong>
                <span>Administrator</span>
              </div>
            </button>
          </div>
        </header>

        <main className="admin-layout-content">
          <Outlet context={{ admin, setAdmin }} />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
