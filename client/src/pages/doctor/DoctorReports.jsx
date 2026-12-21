
import { useEffect, useState } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  Eye,
  Download,
  X,
  FileImage,
  File,
  AlertCircle,
  CalendarDays,
  UserRound
} from "lucide-react";

import { doctorReportsApi } from "../../services/api";
import "./DoctorReports.css";

function DoctorReports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadReports = async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      setError("");

      const response = await doctorReportsApi.getReports();

      setReports(response.data.reports || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load medical reports."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const filteredReports = reports.filter((report) => {
    const patientName = report.patient?.name || "";
    const patientId = report.patient?.patientId || "";
    const reportName = report.originalName || "";

    const searchText =
      `${patientName} ${patientId} ${reportName}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatSize = (bytes) => {
    if (!bytes) return "—";

    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const isImage = (mimeType) =>
    mimeType?.startsWith("image/");

  const isPdf = (mimeType) =>
    mimeType === "application/pdf";

  const closePreview = () => {
    setSelectedReport(null);
    setActionError("");
    setPreviewUrl((oldUrl) => {
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return "";
    });
  };

  const handlePreview = async (report) => {
    try {
      setSelectedReport(report);
      setPreviewLoading(true);
      setActionError("");

      const response = await doctorReportsApi.previewReport(report._id);
      const url = URL.createObjectURL(response.data);

      setPreviewUrl((oldUrl) => {
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return url;
      });
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to preview this report."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownload = async (report) => {
    try {
      setActionError("");

      const response = await doctorReportsApi.downloadReport(report._id);

      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = report.originalName || "medical-report";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to download this report."
      );
    }
  };

  return (
    <div className="doctor-reports-page">

      <div className="doctor-reports-header">
        <div>
          <span className="doctor-reports-eyebrow">
            DOCTOR PORTAL
          </span>
          <h1>Report Analysis</h1>
          <p>
            View and review medical reports uploaded by your patients.
          </p>
        </div>

        <button
          className="doctor-reports-refresh"
          onClick={() => loadReports(true)}
          disabled={refreshing}
        >
          <RefreshCw size={17} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="doctor-reports-summary">
        <div className="doctor-reports-summary-icon">
          <FileText size={25} />
        </div>
        <div>
          <span>Total Medical Reports</span>
          <h2>{reports.length}</h2>
          <p>Reports from your assigned patients</p>
        </div>
      </div>

      <div className="doctor-reports-toolbar">
        <div>
          <h2>Patient Medical Reports</h2>
          <p>Access uploaded reports securely.</p>
        </div>

        <div className="doctor-reports-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search patient or report..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="doctor-reports-error">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => loadReports(true)}>Retry</button>
        </div>
      )}

      {actionError && !selectedReport && (
        <div className="doctor-reports-error">
          <AlertCircle size={18} />
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="doctor-reports-loading">
          <RefreshCw size={25} className="doctor-reports-spinner" />
          <p>Loading medical reports...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="doctor-reports-empty">
          <FileText size={38} />
          <h3>
            {search ? "No matching reports found" : "No medical reports available"}
          </h3>
          <p>
            {search
              ? "Try searching with another patient or report name."
              : "Reports uploaded by your assigned patients will appear here."}
          </p>
        </div>
      ) : (
        <div className="doctor-reports-table-wrapper">
          <table className="doctor-reports-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Report Name</th>
                <th>File Type</th>
                <th>File Size</th>
                <th>Upload Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report._id}>
                  <td>
                    <div className="doctor-report-patient">
                      <div className="doctor-report-patient-icon">
                        <UserRound size={17} />
                      </div>
                      <div>
                        <strong>
                          {report.patient?.name || "Patient"}
                        </strong>
                        <span>
                          {report.patient?.patientId || "Patient ID unavailable"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="doctor-report-file">
                      {isImage(report.mimeType) ? (
                        <FileImage size={19} />
                      ) : (
                        <FileText size={19} />
                      )}
                      <span>{report.originalName}</span>
                    </div>
                  </td>

                  <td>
                    <span className="doctor-report-type">
                      {report.mimeType?.split("/").pop()?.toUpperCase() || "FILE"}
                    </span>
                  </td>

                  <td>{formatSize(report.fileSize)}</td>

                  <td>
                    <div className="doctor-report-date">
                      <CalendarDays size={15} />
                      {formatDate(report.createdAt)}
                    </div>
                  </td>

                  <td>
                    <div className="doctor-report-actions">
                      <button
                        title="Preview report"
                        onClick={() => handlePreview(report)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Download report"
                        onClick={() => handleDownload(report)}
                      >
                        <Download size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Report Preview Modal */}
      {selectedReport && (
        <div
          className="doctor-report-modal-overlay"
          onClick={closePreview}
        >
          <div
            className="doctor-report-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-report-modal-header">
              <div>
                <h2>Report Preview</h2>
                <p>{selectedReport.originalName}</p>
              </div>

              <button onClick={closePreview}>
                <X size={21} />
              </button>
            </div>

            <div className="doctor-report-modal-content">
              {previewLoading ? (
                <div className="doctor-reports-loading">
                  <RefreshCw
                    size={25}
                    className="doctor-reports-spinner"
                  />
                  <p>Opening report...</p>
                </div>
              ) : actionError ? (
                <div className="doctor-reports-empty">
                  <AlertCircle size={30} />
                  <p>{actionError}</p>
                </div>
              ) : previewUrl && isPdf(selectedReport.mimeType) ? (
                <iframe
                  src={previewUrl}
                  title="Medical Report Preview"
                />
              ) : previewUrl && isImage(selectedReport.mimeType) ? (
                <img src={previewUrl} alt="Medical Report" />
              ) : previewUrl ? (
                <div className="doctor-report-unsupported">
                  <File size={35} />
                  <p>Preview is not available for this file type.</p>
                  <button onClick={() => handleDownload(selectedReport)}>
                    <Download size={16} /> Download Report
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorReports;
