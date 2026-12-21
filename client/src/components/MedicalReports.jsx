
import { useEffect, useState } from "react";
import axios from "axios";
import "./MedicalReports.css";

function MedicalReports() {
  const [reports, setReports] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const API = "http://localhost:5000/api/medical-reports";

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API}/my-reports`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setReports(response.data.reports);
    } catch (err) {
      setError("Unable to load medical reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select a medical report.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only PDF, JPG and PNG files are allowed.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("report", selectedFile);

      const response = await axios.post(
        `${API}/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message);
      setSelectedFile(null);

      e.target.reset();

      await fetchReports();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to upload report."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="medical-reports">
      <h2>Medical Reports</h2>
      <p>Upload and manage your medical documents.</p>

      {message && <div className="report-success">{message}</div>}
      {error && <div className="report-error">{error}</div>}

      <div className="report-upload-card">
        <h3>Upload New Report</h3>

        <form onSubmit={handleUpload}>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              setSelectedFile(e.target.files[0] || null)
            }
          />

          <p>Supported formats: PDF, JPG, PNG (Maximum 5 MB)</p>

          <button type="submit" disabled={uploading}>
            {uploading ? "Uploading..." : "Upload Report"}
          </button>
        </form>
      </div>

      <div className="report-list-section">
        <h3>Your Uploaded Reports</h3>

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <p>No medical reports uploaded yet.</p>
        ) : (
          <div className="report-list">
            {reports.map((report) => (
              <div className="report-card" key={report._id}>
                <div>
                  <h4>{report.originalName}</h4>

                  <p>
                    Format: {report.mimeType}
                  </p>

                  <p>
                    Size: {(report.fileSize / 1024).toFixed(2)} KB
                  </p>

                  <p>
                    Uploaded:{" "}
                    {new Date(report.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <span className="report-label">
                  Uploaded
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicalReports;
