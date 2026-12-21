
import { useEffect, useState } from "react";
import {
  Building2,
  Search,
  Plus,
  Pencil,
  Eye,
  Power,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  RefreshCw
} from "lucide-react";
import { adminHospitalsApi } from "../../services/api";
import "./HospitalsManagement.css";

const initialForm = {
  name: "",
  city: "",
  state: "Odisha",
  address: "",
  type: "Government",
  departments: "",
  consultationModes: ["In-person"],
  phone: ""
};

function HospitalsManagement() {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminHospitalsApi.getHospitals({
        page,
        limit: 10,
        search
      });

      setHospitals(response.data.hospitals || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load hospitals. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, [page, search]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const openAddForm = () => {
    setEditingHospital(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (hospital) => {
    setEditingHospital(hospital);
    setForm({
      name: hospital.name || "",
      city: hospital.city || "",
      state: hospital.state || "Odisha",
      address: hospital.address || "",
      type: hospital.type || "Government",
      departments: (hospital.departments || []).join(", "),
      consultationModes: hospital.consultationModes?.length
        ? hospital.consultationModes
        : ["In-person"],
      phone: hospital.phone || ""
    });
    setShowForm(true);
    setSelectedHospital(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (mode) => {
    setForm((prev) => {
      const exists = prev.consultationModes.includes(mode);

      return {
        ...prev,
        consultationModes: exists
          ? prev.consultationModes.filter((item) => item !== mode)
          : [...prev.consultationModes, mode]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.consultationModes.length === 0) {
      alert("Please select at least one consultation mode.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      address: form.address.trim(),
      type: form.type,
      departments: form.departments
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      consultationModes: form.consultationModes,
      phone: form.phone.trim()
    };

    try {
      setSaving(true);

      if (editingHospital) {
        await adminHospitalsApi.updateHospital(
          editingHospital.hospitalId,
          payload
        );
        alert("Hospital updated successfully.");
      } else {
        await adminHospitalsApi.createHospital(payload);
        alert("Hospital added successfully.");
      }

      setShowForm(false);
      setEditingHospital(null);
      setForm(initialForm);
      setPage(1);
      await fetchHospitals();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to save hospital. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (hospital) => {
    const nextStatus = !hospital.isActive;
    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${hospital.name}?`
    );

    if (!confirmed) return;

    try {
      await adminHospitalsApi.updateStatus(
        hospital.hospitalId,
        nextStatus
      );
      await fetchHospitals();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update hospital status."
      );
    }
  };

  return (
    <div className="hospitals-page">
      <div className="hospitals-heading">
        <div>
          <h1>Hospitals Management</h1>
          <p>Manage hospitals registered in CareConnect directory.</p>
        </div>

        <button className="hospital-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Hospital
        </button>
      </div>

      <div className="hospital-summary">
        <div className="hospital-summary-icon">
          <Building2 size={25} />
        </div>
        <div>
          <span>Total hospitals matching your search</span>
          <h2>{pagination.totalHospitals ?? hospitals.length}</h2>
        </div>
      </div>

      <div className="hospital-toolbar">
        <div className="hospital-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by ID, name, city, state or type..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => handleSearch("")} title="Clear search">
              <X size={17} />
            </button>
          )}
        </div>

        <button
          className="hospital-refresh-btn"
          onClick={fetchHospitals}
          title="Refresh"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && <div className="hospital-error">{error}</div>}

      <div className="hospital-table-container">
        {loading ? (
          <div className="hospital-empty">Loading hospitals...</div>
        ) : hospitals.length === 0 ? (
          <div className="hospital-empty">
            <Building2 size={35} />
            <h3>No hospitals found</h3>
            <p>Try another search or add a new hospital.</p>
          </div>
        ) : (
          <table className="hospital-table">
            <thead>
              <tr>
                <th>Hospital</th>
                <th>Hospital ID</th>
                <th>Location</th>
                <th>Type</th>
                <th>Departments</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {hospitals.map((hospital) => (
                <tr key={hospital.hospitalId}>
                  <td>
                    <div className="hospital-name-cell">
                      <div className="hospital-avatar">
                        <Building2 size={19} />
                      </div>
                      <strong>{hospital.name}</strong>
                    </div>
                  </td>

                  <td>{hospital.hospitalId}</td>

                  <td>
                    <span className="hospital-location">
                      <MapPin size={14} />
                      {hospital.city}, {hospital.state}
                    </span>
                  </td>

                  <td>{hospital.type}</td>

                  <td>
                    {hospital.departments?.length || 0}
                  </td>

                  <td>
                    <span
                      className={`hospital-status ${
                        hospital.isActive ? "active" : "inactive"
                      }`}
                    >
                      {hospital.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className="hospital-actions">
                      <button
                        title="View details"
                        onClick={() => setSelectedHospital(hospital)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit hospital"
                        onClick={() => openEditForm(hospital)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title={hospital.isActive ? "Deactivate" : "Activate"}
                        className={hospital.isActive ? "deactivate" : "activate"}
                        onClick={() => handleStatusChange(hospital)}
                      >
                        <Power size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && pagination.totalPages > 1 && (
        <div className="hospital-pagination">
          <span>
            Page {pagination.currentPage || page} of {pagination.totalPages}
          </span>

          <div>
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <div className="hospital-modal-overlay">
          <div className="hospital-modal hospital-form-modal">
            <div className="hospital-modal-header">
              <div>
                <h2>{editingHospital ? "Edit Hospital" : "Add New Hospital"}</h2>
                <p>
                  {editingHospital
                    ? `Hospital ID: ${editingHospital.hospitalId}`
                    : "Enter hospital information below."}
                </p>
              </div>
              <button
                className="hospital-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="hospital-form-grid">
                <label>
                  Hospital Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  City *
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  State *
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Hospital Type *
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                  </select>
                </label>

                <label className="hospital-full-field">
                  Full Address *
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleInputChange}
                    rows="2"
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Departments
                  <input
                    name="departments"
                    value={form.departments}
                    onChange={handleInputChange}
                    placeholder="General Medicine, Cardiology, Dental"
                  />
                  <small>Separate departments with commas.</small>
                </label>

                <div className="hospital-full-field">
                  <span className="hospital-field-label">
                    Consultation Modes *
                  </span>

                  <div className="hospital-checkboxes">
                    {["In-person", "Online"].map((mode) => (
                      <label key={mode}>
                        <input
                          type="checkbox"
                          checked={form.consultationModes.includes(mode)}
                          onChange={() => handleModeChange(mode)}
                        />
                        {mode}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hospital-form-actions">
                <button
                  type="button"
                  className="hospital-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="hospital-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingHospital
                    ? "Save Changes"
                    : "Add Hospital"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedHospital && (
        <div
          className="hospital-modal-overlay"
          onClick={() => setSelectedHospital(null)}
        >
          <div
            className="hospital-modal hospital-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hospital-modal-header">
              <div>
                <h2>Hospital Details</h2>
                <p>{selectedHospital.hospitalId}</p>
              </div>
              <button
                className="hospital-close-btn"
                onClick={() => setSelectedHospital(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="hospital-details-content">
              <div className="hospital-detail-title">
                <div className="hospital-avatar large">
                  <Building2 size={26} />
                </div>
                <div>
                  <h3>{selectedHospital.name}</h3>
                  <span
                    className={`hospital-status ${
                      selectedHospital.isActive ? "active" : "inactive"
                    }`}
                  >
                    {selectedHospital.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="hospital-detail-grid">
                <div><span>City</span><strong>{selectedHospital.city}</strong></div>
                <div><span>State</span><strong>{selectedHospital.state}</strong></div>
                <div><span>Type</span><strong>{selectedHospital.type}</strong></div>
                <div><span>Phone</span><strong>{selectedHospital.phone || "Not provided"}</strong></div>
                <div className="hospital-detail-full">
                  <span>Address</span>
                  <strong>{selectedHospital.address}</strong>
                </div>
                <div className="hospital-detail-full">
                  <span>Departments</span>
                  <strong>
                    {selectedHospital.departments?.length
                      ? selectedHospital.departments.join(", ")
                      : "No departments added"}
                  </strong>
                </div>
                <div className="hospital-detail-full">
                  <span>Consultation Modes</span>
                  <strong>
                    {selectedHospital.consultationModes?.join(", ") || "Not specified"}
                  </strong>
                </div>
                <div className="hospital-detail-full">
                  <span>Directory Source</span>
                  <strong>
                    {selectedHospital.isSampleDirectory
                      ? "Sample directory"
                      : "Admin added"}
                  </strong>
                </div>
                <div className="hospital-detail-full">
                  <span>Created On</span>
                  <strong>
                    {selectedHospital.createdAt
                      ? new Date(selectedHospital.createdAt).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </div>
              </div>

              <div className="hospital-form-actions">
                <button
                  className="hospital-cancel-btn"
                  onClick={() => setSelectedHospital(null)}
                >
                  Close
                </button>
                <button
                  className="hospital-primary-btn"
                  onClick={() => openEditForm(selectedHospital)}
                >
                  <Pencil size={16} />
                  Edit Hospital
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HospitalsManagement;
