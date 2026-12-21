
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarDays,
  FileText,
  FolderHeart,
  UserRound,
  Activity,
  Users,
  Ticket,
  Stethoscope,
  Bell,
  Settings,
  CircleHelp,
  LogOut,
  HeartPulse
} from "lucide-react";

import "./PatientDashboard.css";
import DoctorAvailability from "./DoctorAvailability";
import UpcomingAppointments from "./UpcomingAppointments";
import BookAppointment from "./BookAppointment";
import MedicalReports from "./MedicalReports";
import HealthRecords from "./HealthRecords";
import HealthTracking from "./HealthTracking";
import QueueStatus from "./QueueStatus";
import Notifications from "./Notifications";
import MyHealthProfile from "./MyHealthProfile";
import QueueToken from "./QueueToken";
import HelpSupport from "./HelpSupport";



function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [error, setError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread notification count
  const refreshUnreadCount = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/notifications",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Unable to fetch unread notifications.");
    }
  };

  // Fetch patient profile
  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get("http://localhost:5000/api/patients/profile", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then((response) => {
      setPatient(response.data.patient);
    })
    .catch(() => {
      setError("Unable to load patient profile. Please login again.");
    });
  }, []);

  // Fetch unread count when dashboard loads
  useEffect(() => {
    refreshUnreadCount();
  }, []);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Book Appointment", icon: CalendarPlus },
    { name: "Upcoming Appointments", icon: CalendarDays },
    { name: "Medical Reports", icon: FileText },
    { name: "Health Records", icon: FolderHeart },
    { name: "My Health Profile", icon: UserRound },
    { name: "Health Tracking", icon: Activity },
    { name: "Queue Status", icon: Users },
    { name: "Queue Token", icon: Ticket },
    { name: "Doctor Availability", icon: Stethoscope },
    { name: "Notifications", icon: Bell },
    { name: "Settings", icon: Settings },
    { name: "Help & Support", icon: CircleHelp }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.reload();
  };

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  if (!patient) {
    return <div className="dashboard-loading">Loading CareConnect...</div>;
  }

  return (
    <div className="dashboard-container">

      <aside className="sidebar">

        <div className="sidebar-brand">
          <HeartPulse size={27} />
          <span>CareConnect</span>
        </div>

        <p className="menu-heading">PATIENT MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {item.name === "Notifications" && unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button className="menu-item logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h2>{activePage}</h2>
            <p>Welcome to your personal healthcare dashboard.</p>
          </div>

          <div className="patient-avatar">
            {patient.name.charAt(0).toUpperCase()}
          </div>
        </header>
             {activePage === "Dashboard" && (
  <>
  
        <section className="welcome-card">
          <div>
            <h1>Hello, {patient.name}!</h1>
            <p>Take care of your health with CareConnect.</p>
            <span>Patient ID: {patient.patientId}</span>
          </div>

          <HeartPulse size={85} />
        </section>

        <section className="dashboard-cards">

          <div className="dashboard-card">
            <CalendarDays />
            <h3>Upcoming Appointments</h3>
            <p>View your scheduled visits</p>
          </div>

          <div className="dashboard-card">
            <FileText />
            <h3>Medical Reports</h3>
            <p>Access your medical documents</p>
          </div>

          <div className="dashboard-card">
            <Activity />
            <h3>Health Tracking</h3>
            <p>Monitor your health information</p>
          </div>

          <div className="dashboard-card">
            <Ticket />
            <h3>Queue Status</h3>
            <p>Check your appointment queue</p>
          </div>

        </section>
        </>
)}

        <section className="dashboard-content">

          <h2>{activePage}</h2>

          {activePage === "Medical Reports" ? (
            <MedicalReports />
          ) : activePage === "Health Records" ? (
            <HealthRecords />
          ) : activePage === "Notifications" ? (
            <Notifications
              onNotificationsUpdated={refreshUnreadCount}
            />
          ) : activePage === "Health Tracking" ? (
            <HealthTracking />
          ) : activePage === "Queue Status" ? (
            <QueueStatus />
          ) : activePage === "Queue Token" ? (
            <QueueToken />
            ) : activePage === "Settings" ? (
            <Settings />
            ) : activePage === "Help & Support" ? (
  <HelpSupport />
          ) : activePage === "Doctor Availability" ? (
            <DoctorAvailability />
          ) : activePage === "Book Appointment" ? (
            <BookAppointment patient={patient} />
          ) : activePage === "Upcoming Appointments" ? (
            <UpcomingAppointments />
          ) : activePage === "My Health Profile" ? (
            <MyHealthProfile />
          ) : (
            <p>
              {activePage === "Dashboard"
                ? "Your healthcare information will appear here."
                : `${activePage} module will be available here.`}
            </p>
          )}

        </section>

      </main>
    </div>
  );
}

export default PatientDashboard;
