
import { useLocation } from "react-router-dom";
import { Clock3, HeartPulse } from "lucide-react";

function DoctorComingSoon() {
  const location = useLocation();

  const pageNames = {
    "/doctor/appointments": "Appointments",
    "/doctor/patient-details": "Patient Details",
    "/doctor/reports": "Report Analysis",
    "/doctor/follow-ups": "Follow-up Questions",
    "/doctor/queue": "Queue Management",
    "/doctor/prescriptions": "Prescriptions",
    "/doctor/referrals": "Referrals",
    "/doctor/notifications": "Notifications",
    "/doctor/profile": "My Profile",
    "/doctor/settings": "Settings"
  };

  const pageName = pageNames[location.pathname] || "Doctor Portal";

  return (
    <div className="doctor-coming-soon">
      <div className="doctor-coming-soon-icon">
        <HeartPulse size={38} />
      </div>

      <h2>{pageName}</h2>

      <p className="doctor-coming-soon-message">
        This section is being prepared for the CareConnect Doctor Portal.
      </p>

      <div className="doctor-coming-soon-label">
        <Clock3 size={18} />
        Coming Soon
      </div>
    </div>
  );
}

export default DoctorComingSoon;
