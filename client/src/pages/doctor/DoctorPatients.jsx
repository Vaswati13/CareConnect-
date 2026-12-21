
import { useEffect, useState } from "react";
import {
  Search,
  Users,
  Eye,
  RefreshCw,
  Mail,
  Phone,
  CalendarDays
} from "lucide-react";

import { doctorPatientsApi } from "../../services/api";
import { useNavigate } from "react-router-dom";
import "./DoctorPatients.css";

function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await doctorPatientsApi.getPatients();

      setPatients(response.data.patients || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients = patients.filter((patient) => {
    const value = search.toLowerCase();

    return (
      patient.name?.toLowerCase().includes(value) ||
      patient.patientId?.toLowerCase().includes(value) ||
      patient.email?.toLowerCase().includes(value) ||
      patient.phone?.includes(value)
    );
  });

  return (
    <div className="doctor-patients-page">

      <div className="doctor-patients-header">
        <div>
          <span className="doctor-dashboard-eyebrow">
            DOCTOR PORTAL
          </span>
          <h1>My Patients</h1>
          <p>View and manage patients assigned to you.</p>
        </div>

        <button
          className="patients-refresh-btn"
          onClick={loadPatients}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="patients-summary-card">
        <div className="patients-summary-icon">
          <Users size={25} />
        </div>
        <div>
          <span>Total Assigned Patients</span>
          <h2>{patients.length}</h2>
        </div>
      </div>

      <div className="patients-toolbar">
        <div className="patients-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name, Patient ID, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="patients-error">
          {error}
          <button onClick={loadPatients}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="patients-loading">
          Loading assigned patients...
        </div>
      ) : (
        <div className="patients-table-card">

          <div className="patients-table-heading">
            <h2>Patient Directory</h2>
            <span>{filteredPatients.length} patients found</span>
          </div>

          {filteredPatients.length === 0 ? (
            <div className="patients-empty">
              <Users size={38} />
              <h3>No patients found</h3>
              <p>
                {search
                  ? "Try another search term."
                  : "No patients are currently assigned to you."}
              </p>
            </div>
          ) : (
            <div className="patients-table-scroll">
              <table className="doctor-patients-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Patient ID</th>
                    <th>Contact</th>
                    <th>Appointments</th>
                    <th>Latest Appointment</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr key={patient._id}>
                      <td>
                        <div
                          className="patient-name-cell"
                          onClick={() =>
                            navigate(`/doctor/patient-details/${patient._id}`)
                          }
                          style={{ cursor: "pointer" }}
                        >
                          <div className="patient-avatar">
                            {patient.name?.charAt(0).toUpperCase()}
                          </div>
                          <strong>{patient.name}</strong>
                        </div>
                      </td>

                      <td>{patient.patientId}</td>

                      <td>
                        <div className="patient-contact-cell">
                          <span>
                            <Mail size={13} />
                            {patient.email}
                          </span>
                          <span>
                            <Phone size={13} />
                            {patient.phone}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="appointment-count">
                          {patient.appointmentCount}
                        </span>
                      </td>

                      <td>
                        {patient.latestAppointment ? (
                          <div className="patient-latest-appointment">
                            <span>
                              <CalendarDays size={13} />
                              {new Date(
                                patient.latestAppointment.appointmentDate
                              ).toLocaleDateString("en-IN")}
                            </span>
                            <small>
                              {patient.latestAppointment.status}
                            </small>
                          </div>
                        ) : "—"}
                      </td>

                      <td>
                        <button
  className="patient-view-btn"
  onClick={() =>
    navigate(`/doctor/patient-details/${patient._id}`)
  }
>
  <Eye size={15} /> View
</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default DoctorPatients;
