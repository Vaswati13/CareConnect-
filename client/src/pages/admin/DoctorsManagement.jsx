
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Search,
  Stethoscope,
  X,
  Plus,
  UserPlus
} from "lucide-react";
import { adminDoctorsApi } from "../../services/api";
import "./DoctorsManagement.css";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function DoctorsManagement() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Add Doctor states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [addError, setAddError] = useState("");
  const [createdDoctorId, setCreatedDoctorId] = useState("");

  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    password: "",
    hospital: "",
    department: "",
    specialization: "",
    availableDays: [],
    timeSlots: ""
  });

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminDoctorsApi.getDoctors({
        page,
        limit: 10,
        search: appliedSearch
      });

      setDoctors(response.data.doctors || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load doctors. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [page, appliedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const handleViewDoctor = async (doctorId) => {
    try {
      setDetailsLoading(true);
      setSelectedDoctor(null);

      const response = await adminDoctorsApi.getDoctor(doctorId);
      setSelectedDoctor(response.data.doctor);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load doctor details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setDoctorForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDayChange = (day) => {
    setDoctorForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((item) => item !== day)
        : [...prev.availableDays, day]
    }));
  };

  const resetDoctorForm = () => {
    setDoctorForm({
      name: "",
      email: "",
      password: "",
      hospital: "",
      department: "",
      specialization: "",
      availableDays: [],
      timeSlots: ""
    });
    setAddError("");
    setCreatedDoctorId("");
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();

    try {
      setAddingDoctor(true);
      setAddError("");
      setCreatedDoctorId("");

      const timeSlots = doctorForm.timeSlots
        .split(",")
        .map((slot) => slot.trim())
        .filter(Boolean);

      const payload = {
        name: doctorForm.name.trim(),
        email: doctorForm.email.trim(),
        password: doctorForm.password,
        hospital: doctorForm.hospital.trim(),
        department: doctorForm.department.trim(),
        specialization: doctorForm.specialization.trim(),
        availableDays: doctorForm.availableDays,
        timeSlots
      };

      const response = await adminDoctorsApi.createDoctor(payload);

      const newDoctorId = response.data.doctor?.doctorId;

      setCreatedDoctorId(newDoctorId || "Generated successfully");

      // Refresh the registered doctors list
      setPage(1);
      setAppliedSearch("");
      setSearch("");

      // Keep success message visible
      setDoctorForm({
        name: "",
        email: "",
        password: "",
        hospital: "",
        department: "",
        specialization: "",
        availableDays: [],
        timeSlots: ""
      });

    } catch (err) {
      setAddError(
        err.response?.data?.message ||
          "Unable to register doctor. Please try again."
      );
    } finally {
      setAddingDoctor(false);
    }
  };

  const closeAddModal = () => {
    if (addingDoctor) return;

    setShowAddModal(false);
    resetDoctorForm();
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
    <div className="doctors-management">

      <div className="doctors-header">
        <div>
          <h1>Doctors Management</h1>
          <p>View and monitor registered doctors.</p>
        </div>

        <div className="doctors-header-actions">
          <button
            className="doctors-add-btn"
            onClick={() => {
              resetDoctorForm();
              setShowAddModal(true);
            }}
          >
            <UserPlus size={17} />
            Add New Doctor
          </button>

          <button
            className="doctors-back-btn"
            onClick={() => navigate("/admin/dashboard")}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="doctors-summary">
        <div className="doctors-summary-card">
          <div className="doctors-summary-icon">
            <Stethoscope size={24} />
          </div>
          <div>
            <span>Total Registered Doctors</span>
            <h2>{pagination.totalDoctors ?? 0}</h2>
          </div>
        </div>
      </div>

      <div className="doctors-content">

        <form className="doctors-search" onSubmit={handleSearch}>
          <div className="doctors-search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by doctor ID, name, email, hospital or department..."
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
            className="doctors-reset-btn"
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
          <div className="doctors-message">Loading doctors...</div>
        ) : error ? (
          <div className="doctors-error">
            <span>{error}</span>
            <button onClick={fetchDoctors}>Retry</button>
          </div>
        ) : doctors.length === 0 ? (
          <div className="doctors-message">
            <Stethoscope size={34} />
            <span>No registered doctors found.</span>
          </div>
        ) : (
          <>
            <div className="doctors-table-wrapper">
              <table className="doctors-table">
                <thead>
                  <tr>
                    <th>Doctor ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Hospital</th>
                    <th>Department</th>
                    <th>Availability</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td className="doctors-id-cell">
                        {doctor.doctorId}
                      </td>
                      <td className="doctors-name-cell">
                        {doctor.name}
                      </td>
                      <td>{doctor.email || "N/A"}</td>
                      <td>{doctor.hospital}</td>
                      <td>{doctor.department}</td>
                      <td>
                        <span
                          className={
                            doctor.isAvailable
                              ? "doctor-available"
                              : "doctor-unavailable"
                          }
                        >
                          {doctor.isAvailable
                            ? "Available"
                            : "Unavailable"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="doctor-view-btn"
                          onClick={() =>
                            handleViewDoctor(doctor.doctorId)
                          }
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

            <div className="doctors-pagination">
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

      {/* ADD DOCTOR MODAL */}
      {showAddModal && (
        <div
          className="doctor-modal-overlay"
          onClick={closeAddModal}
        >
          <div
            className="doctor-modal add-doctor-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-modal-header">
              <div className="doctor-modal-title-wrap">
                <div className="doctor-modal-avatar">
                  <UserPlus size={20} />
                </div>
                <div>
                  <h2>Add New Doctor</h2>
                  <span>Register a doctor in CareConnect</span>
                </div>
              </div>

              <button
                className="doctor-modal-x"
                onClick={closeAddModal}
                aria-label="Close add doctor form"
              >
                <X size={19} />
              </button>
            </div>

            {createdDoctorId ? (
              <div className="doctor-created-success">
                <Stethoscope size={38} />
                <h3>Doctor Registered Successfully!</h3>
                <p>The new doctor account has been created.</p>

                <div className="generated-doctor-id">
                  <span>Generated Doctor ID</span>
                  <strong>{createdDoctorId}</strong>
                </div>

                <p className="doctor-credential-note">
                  Share the Doctor ID and the initial password
                  securely with the doctor.
                </p>

                <button
                  className="doctors-add-btn"
                  onClick={closeAddModal}
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                className="add-doctor-form"
                onSubmit={handleAddDoctor}
              >
                <div className="add-doctor-grid">

                  <div className="add-doctor-field">
                    <label>Doctor Name *</label>
                    <input
                      name="name"
                      value={doctorForm.name}
                      onChange={handleFormChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  <div className="add-doctor-field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={doctorForm.email}
                      onChange={handleFormChange}
                      placeholder="doctor@example.com"
                      required
                    />
                  </div>

                  <div className="add-doctor-field">
                    <label>Initial Password *</label>
                    <input
                      type="password"
                      name="password"
                      value={doctorForm.password}
                      onChange={handleFormChange}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="add-doctor-field">
                    <label>Hospital *</label>
                    <input
                      name="hospital"
                      value={doctorForm.hospital}
                      onChange={handleFormChange}
                      placeholder="Enter hospital name"
                      required
                    />
                  </div>

                  <div className="add-doctor-field">
                    <label>Department *</label>
                    <input
                      name="department"
                      value={doctorForm.department}
                      onChange={handleFormChange}
                      placeholder="e.g. General Medicine"
                      required
                    />
                  </div>

                  <div className="add-doctor-field">
                    <label>Specialization *</label>
                    <input
                      name="specialization"
                      value={doctorForm.specialization}
                      onChange={handleFormChange}
                      placeholder="e.g. Cardiologist"
                      required
                    />
                  </div>

                </div>

                <div className="add-doctor-field">
                  <label>Available Days</label>
                  <div className="doctor-days-grid">
                    {DAYS.map((day) => (
                      <label
                        className="doctor-day-option"
                        key={day}
                      >
                        <input
                          type="checkbox"
                          checked={doctorForm.availableDays.includes(day)}
                          onChange={() => handleDayChange(day)}
                        />
                        {day}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="add-doctor-field">
                  <label>Time Slots</label>
                  <input
                    name="timeSlots"
                    value={doctorForm.timeSlots}
                    onChange={handleFormChange}
                    placeholder="09:00 AM - 12:00 PM, 02:00 PM - 05:00 PM"
                  />
                  <small>
                    Enter multiple time slots separated by commas.
                  </small>
                </div>

                {addError && (
                  <div className="add-doctor-error">
                    {addError}
                  </div>
                )}

                <div className="add-doctor-actions">
                  <button
                    type="button"
                    className="doctor-modal-close"
                    onClick={closeAddModal}
                    disabled={addingDoctor}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="doctors-add-btn"
                    disabled={addingDoctor}
                  >
                    <Plus size={16} />
                    {addingDoctor ? "Registering..." : "Register Doctor"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* VIEW DOCTOR DETAILS MODAL */}
      {detailsLoading && (
        <div className="doctor-modal-overlay">
          <div className="doctor-modal doctor-modal-loading">
            Loading doctor details...
          </div>
        </div>
      )}

      {selectedDoctor && (
        <div
          className="doctor-modal-overlay"
          onClick={() => setSelectedDoctor(null)}
        >
          <div
            className="doctor-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-modal-header">
              <div className="doctor-modal-title-wrap">
                <div className="doctor-modal-avatar">
                  <Stethoscope size={20} />
                </div>
                <div>
                  <h2>Doctor Details</h2>
                  <span>{selectedDoctor.doctorId}</span>
                </div>
              </div>

              <button
                className="doctor-modal-x"
                onClick={() => setSelectedDoctor(null)}
                aria-label="Close doctor details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="doctor-detail-list">
              <p>
                <strong>Doctor ID:</strong>
                <span>{selectedDoctor.doctorId}</span>
              </p>
              <p>
                <strong>Name:</strong>
                <span>{selectedDoctor.name}</span>
              </p>
              <p>
                <strong>Email:</strong>
                <span>{selectedDoctor.email || "N/A"}</span>
              </p>
              <p>
                <strong>Hospital:</strong>
                <span>{selectedDoctor.hospital}</span>
              </p>
              <p>
                <strong>Department:</strong>
                <span>{selectedDoctor.department}</span>
              </p>
              <p>
                <strong>Specialization:</strong>
                <span>{selectedDoctor.specialization}</span>
              </p>
              <p>
                <strong>Availability:</strong>
                <span
                  className={
                    selectedDoctor.isAvailable
                      ? "doctor-available"
                      : "doctor-unavailable"
                  }
                >
                  {selectedDoctor.isAvailable
                    ? "Available"
                    : "Unavailable"}
                </span>
              </p>
              <p>
                <strong>Registered:</strong>
                <span>{formatDate(selectedDoctor.createdAt)}</span>
              </p>
            </div>

            <h3>Available Days</h3>
            <p className="doctor-schedule-box">
              {selectedDoctor.availableDays?.length
                ? selectedDoctor.availableDays.join(", ")
                : "Not specified"}
            </p>

            <h3>Time Slots</h3>
            <p className="doctor-schedule-box">
              {selectedDoctor.timeSlots?.length
                ? selectedDoctor.timeSlots.join(", ")
                : "Not specified"}
            </p>

            <div className="doctor-modal-footer">
              <button
                className="doctor-modal-close"
                onClick={() => setSelectedDoctor(null)}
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

export default DoctorsManagement;
