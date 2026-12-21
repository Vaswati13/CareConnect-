import { useEffect, useState } from "react";
import axios from "axios";
import "./UpcomingAppointments.css";

function UpcomingAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/appointments/my-appointments",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setAppointments(response.data.appointments);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load appointments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  if (loading) return <p>Loading appointments...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="upcoming-appointments">
      <h2>Upcoming Appointments</h2>
      <p>View and track your booked appointments.</p>

      {appointments.length === 0 ? (
        <div className="appointment-empty">
          <h3>No Appointments Found</h3>
          <p>Your booked appointments will appear here.</p>
        </div>
      ) : (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <div
              className="appointment-card"
              key={appointment._id}
            >
              <div className="appointment-card-header">
                <h3>{appointment.appointmentId}</h3>

                <span className={`status ${appointment.status.toLowerCase()}`}>
                  {appointment.status}
                </span>
              </div>

              <p>
                <strong>Doctor:</strong>{" "}
                {appointment.doctor?.name || "Doctor unavailable"}
              </p>

              <p>
                <strong>Specialization:</strong>{" "}
                {appointment.doctor?.specialization || "N/A"}
              </p>

              <p>
                <strong>Hospital:</strong> {appointment.hospital}
              </p>

              <p>
                <strong>Department:</strong> {appointment.department}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(appointment.appointmentDate).toLocaleDateString("en-IN")}
              </p>

              <p>
                <strong>Time:</strong> {appointment.timeSlot}
              </p>

              <p>
                <strong>Appointment Type:</strong> {appointment.appointmentType}
              </p>

              <p>
                <strong>Reason:</strong> {appointment.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UpcomingAppointments;