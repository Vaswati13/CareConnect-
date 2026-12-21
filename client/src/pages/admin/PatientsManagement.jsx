import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Search,
  UserCheck,
  Users,
  X
} from "lucide-react";
import { adminPatientsApi } from "../../services/api";
import "./PatientsManagement.css";

function PatientsManagement() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Fetch patients from MongoDB
  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminPatientsApi.getPatients({
        page,
        limit: 10,
        search: appliedSearch
      });

      setPatients(response.data.patients || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load patients. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [page, appliedSearch]);

  // Search patients
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  // View patient details
  const handleViewPatient = async (patientId) => {
    try {
      setDetailsLoading(true);
      setSelectedPatient(null);

      const response = await adminPatientsApi.getPatient(patientId);

      setSelectedPatient(response.data.patient);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load patient details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="patients-management">
      <div className="patients-header">
        <div>
          <h1>Patients Management</h1>
          <p>View and manage registered patient records.</p>
        </div>

        <button
          className="patients-back-btn"
          onClick={() => navigate("/admin/dashboard")}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      <div className="patients-summary">
        <div className="patients-summary-card">
          <div className="patients-summary-icon">
            <Users size={24} />
          </div>
          <div>
            <span>Total Registered Patients</span>
            <h2>{pagination.totalPatients ?? 0}</h2>
          </div>
        </div>
      </div>

      <div className="patients-content">
        <form className="patients-search" onSubmit={handleSearch}>
          <div className="patients-search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by name, email, phone or Patient ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button type="submit">
            <Search size={15} />
            Search
          </button>

          <button
            type="button"
            className="patients-reset-btn"
            onClick={() => {
              setSearch("");
              setPage(1);
              setAppliedSearch("");
            }}
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </form>

        {loading ? (
          <div className="patients-message">Loading patients...</div>
        ) : error ? (
          <div className="patients-error">
            <span>{error}</span>
            <button onClick={fetchPatients}>Retry</button>
          </div>
        ) : patients.length === 0 ? (
          <div className="patients-message">
            <Users size={34} />
            <span>No registered patients found.</span>
          </div>
        ) : (
          <>
            <div className="patients-table-wrapper">
              <table className="patients-table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Registered On</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient._id}>
                      <td className="patients-id-cell">{patient.patientId}</td>
                      <td className="patients-name-cell">{patient.name}</td>
                      <td>{patient.email}</td>
                      <td>{patient.phone}</td>
                      <td>{formatDate(patient.createdAt)}</td>
                      <td>
                        <button
                          className="patient-view-btn"
                          onClick={() => handleViewPatient(patient.patientId)}
                        >
                          <Eye size={14} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="patients-pagination">
              <span>
                Page {pagination.currentPage || 1} of{" "}
                {pagination.totalPages || 1}
              </span>

              <div>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  disabled={page >= (pagination.totalPages || 1)}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Patient Details Modal */}
      {detailsLoading && (
        <div className="patient-modal-overlay">
          <div className="patient-modal patient-modal-loading">
            Loading patient details...
          </div>
        </div>
      )}

      {selectedPatient && (
        <div
          className="patient-modal-overlay"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="patient-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="patient-modal-header">
              <div className="patient-modal-title-wrap">
                <div className="patient-modal-avatar">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h2>Patient Details</h2>
                  <span>{selectedPatient.patientId}</span>
                </div>
              </div>
              <button
                className="patient-modal-x"
                onClick={() => setSelectedPatient(null)}
                aria-label="Close patient details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="patient-detail-list">
              <p><strong>Patient ID:</strong> <span>{selectedPatient.patientId}</span></p>
              <p><strong>Name:</strong> <span>{selectedPatient.name}</span></p>
              <p><strong>Email:</strong> <span>{selectedPatient.email}</span></p>
              <p><strong>Phone:</strong> <span>{selectedPatient.phone}</span></p>
              <p><strong>Registered:</strong> <span>{formatDate(selectedPatient.createdAt)}</span></p>
            </div>

            <h3>Notification Preferences</h3>

            <div className="patient-detail-list">
              <p>
                <strong>Appointment Notifications:</strong>{" "}
                <span
                  className={`patient-pref-badge ${
                    selectedPatient.preferences?.appointmentNotifications
                      ? "enabled"
                      : "disabled"
                  }`}
                >
                  {selectedPatient.preferences?.appointmentNotifications
                    ? "Enabled"
                    : "Disabled"}
                </span>
              </p>

              <p>
                <strong>Email Notifications:</strong>{" "}
                <span
                  className={`patient-pref-badge ${
                    selectedPatient.preferences?.emailNotifications
                      ? "enabled"
                      : "disabled"
                  }`}
                >
                  {selectedPatient.preferences?.emailNotifications
                    ? "Enabled"
                    : "Disabled"}
                </span>
              </p>

              <p>
                <strong>SMS Reminders:</strong>{" "}
                <span
                  className={`patient-pref-badge ${
                    selectedPatient.preferences?.smsReminders
                      ? "enabled"
                      : "disabled"
                  }`}
                >
                  {selectedPatient.preferences?.smsReminders
                    ? "Enabled"
                    : "Disabled"}
                </span>
              </p>
            </div>

            <div className="patient-modal-footer">
              <button
                className="patient-modal-close"
                onClick={() => setSelectedPatient(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientsManagement;
