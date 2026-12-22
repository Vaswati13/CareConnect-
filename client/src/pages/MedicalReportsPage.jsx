import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  Eye,
  File,
  FileText,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
  X
} from "lucide-react";
import { reportsApi } from "../services/api";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner
} from "../components/common/StateViews";
import {
  formatDateTime,
  formatFileSize,
  getApiErrorMessage
} from "../utils/formatters";
import "./MedicalReportsPage.css";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

async function getReportErrorMessage(error, fallback) {
  const responseData = error?.response?.data;
  if (typeof Blob !== "undefined" && responseData instanceof Blob) {
    const responseText = await responseData.text();
    if (responseText) {
      try {
        const payload = JSON.parse(responseText);
        if (payload.message) return payload.message;
      } catch (parseError) {
        if (!(parseError instanceof SyntaxError)) throw parseError;
      }
    }
  }
  return getApiErrorMessage(error, fallback);
}

function MedicalReportsPage() {
  const [reports, setReports] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [previewReport, setPreviewReport] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);

  const fetchReports = useCallback(async () => {
    try {
      setError("");
      const response = await reportsApi.getMyReports();
      setReports(response.data.reports || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load medical reports."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    reportsApi
      .getMyReports()
      .then((response) => {
        if (active) setReports(response.data.reports || []);
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load medical reports."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (file) => {
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only PDF, JPG, and PNG files are allowed.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("File size must not exceed 5 MB.");
      setSelectedFile(null);
      return;
    }
    setError("");
    setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a medical report to upload.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("report", selectedFile);

      const response = await reportsApi.uploadReport(formData);
      setMessage(response.data.message || "Medical report uploaded successfully.");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchReports();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to upload medical report."));
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (report) => {
    try {
      setBusyId(report._id);
      setError("");
      const response = await reportsApi.downloadReportBlob(report._id, false);
      const blobUrl = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = report.originalName || "medical-report";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      setError(
        await getReportErrorMessage(err, "Unable to download medical report.")
      );
    } finally {
      setBusyId("");
    }
  };

  const handleViewDetails = async (report) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }
    setPreviewReport(report);
    setPreviewLoading(true);
    try {
      const response = await reportsApi.downloadReportBlob(report._id, true);
      const url = URL.createObjectURL(
        new Blob([response.data], { type: report.mimeType })
      );
      setPreviewUrl(url);
    } catch (err) {
      setPreviewUrl("");
      setError(
        await getReportErrorMessage(err, "Unable to preview medical report.")
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setPreviewReport(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setError("");
      setMessage("");
      const response = await reportsApi.deleteReport(deleteTarget._id);
      setMessage(response.data.message || "Medical report deleted successfully.");
      setDeleteTarget(null);
      await fetchReports();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to delete medical report."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="cc-page">
      <PageHeader
        title="Medical Reports"
        subtitle="Upload, preview, download, and securely manage your lab results and scans."
        actions={
          <span className="cc-badge cc-badge-primary">
            {reports.length} {reports.length === 1 ? "Report" : "Reports"}
          </span>
        }
      />

      <SuccessBanner message={message} />
      <ErrorBanner message={error} onRetry={fetchReports} />

      <form className="cc-card cc-card-padded cc-report-upload" onSubmit={handleUpload}>
        <div
          className={`cc-dropzone ${dragOver ? "drag-over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            validateAndSelectFile(e.dataTransfer.files?.[0] || null);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => validateAndSelectFile(e.target.files?.[0] || null)}
            hidden
          />

          <div className="cc-dropzone-icon">
            <UploadCloud size={24} />
          </div>
          <h3>
            {selectedFile
              ? selectedFile.name
              : "Drag & drop your medical report or click to browse"}
          </h3>
          <p>
            {selectedFile
              ? `Ready to upload · ${formatFileSize(selectedFile.size)}`
              : "Supported formats: PDF, JPG, PNG · Maximum size 5 MB"}
          </p>
        </div>

        <div className="cc-report-upload-actions">
          {selectedFile && (
            <button
              type="button"
              className="cc-btn cc-btn-secondary"
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="cc-btn cc-btn-primary"
            disabled={uploading || !selectedFile}
          >
            <UploadCloud size={16} />
            {uploading ? "Uploading..." : "Upload Report"}
          </button>
        </div>
      </form>

      <div className="cc-card cc-card-padded">
        <div className="cc-section-header">
          <div>
            <h2>Uploaded Reports</h2>
            <p>All documents stored securely in your patient account.</p>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading medical reports..." />
        ) : reports.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No medical reports uploaded yet"
            description="Upload your first lab report, prescription, or imaging document above."
          />
        ) : (
          <div className="cc-table-wrap">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Document Name</th>
                  <th>Format</th>
                  <th>File Size</th>
                  <th>Uploaded On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => {
                  const isPdf = report.mimeType?.includes("pdf");
                  return (
                    <tr key={report._id}>
                      <td>
                        <div className="cc-report-file-cell">
                          <span className="cc-report-file-icon">
                            {isPdf ? (
                              <FileText size={16} />
                            ) : report.mimeType?.startsWith("image/") ? (
                              <ImageIcon size={16} />
                            ) : (
                              <File size={16} />
                            )}
                          </span>
                          <span className="cc-table-primary">
                            {report.originalName}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="cc-badge cc-badge-cyan">
                          {isPdf
                            ? "PDF"
                            : report.mimeType?.split("/")[1]?.toUpperCase() || "FILE"}
                        </span>
                      </td>
                      <td>{formatFileSize(report.fileSize)}</td>
                      <td>{formatDateTime(report.createdAt)}</td>
                      <td>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="cc-btn cc-btn-secondary cc-btn-sm"
                            onClick={() => handleViewDetails(report)}
                          >
                            <Eye size={14} />
                            View
                          </button>
                          <button
                            type="button"
                            className="cc-btn cc-btn-soft cc-btn-sm"
                            onClick={() => handleDownload(report)}
                            disabled={busyId === report._id}
                          >
                            <Download size={14} />
                            {busyId === report._id ? "Saving..." : "Download"}
                          </button>
                          <button
                            type="button"
                            className="cc-btn cc-btn-danger-soft cc-btn-sm"
                            onClick={() => setDeleteTarget(report)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Preview / Details Modal */}
      {previewReport && (
        <div className="cc-modal-backdrop" onClick={closePreview}>
          <div
            className="cc-modal"
            style={{ maxWidth: 720 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cc-modal-header">
              <div>
                <h3>{previewReport.originalName}</h3>
                <p className="cc-modal-sub">
                  {formatFileSize(previewReport.fileSize)} · Uploaded{" "}
                  {formatDateTime(previewReport.createdAt)}
                </p>
              </div>
              <button type="button" className="cc-icon-btn" onClick={closePreview}>
                <X size={17} />
              </button>
            </div>

            {previewLoading ? (
              <LoadingState message="Loading report preview..." rows={2} />
            ) : previewUrl ? (
              previewReport.mimeType?.startsWith("image/") ? (
                <img
                  src={previewUrl}
                  alt={previewReport.originalName}
                  style={{
                    width: "100%",
                    maxHeight: 420,
                    objectFit: "contain",
                    borderRadius: 12,
                    border: "1px solid var(--border)"
                  }}
                />
              ) : (
                <iframe
                  src={previewUrl}
                  title={previewReport.originalName}
                  style={{
                    width: "100%",
                    height: 440,
                    borderRadius: 12,
                    border: "1px solid var(--border)"
                  }}
                />
              )
            ) : (
              <div className="cc-alert cc-alert-info">
                Preview unavailable for this stored file. Use Download to open
                it locally.
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 18
              }}
            >
              <button
                type="button"
                className="cc-btn cc-btn-primary"
                onClick={() => handleDownload(previewReport)}
              >
                <Download size={15} />
                Download Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="cc-modal-backdrop"
          onClick={() => setDeleteTarget(null)}
        >
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-header">
              <div>
                <h3>Delete Medical Report</h3>
                <p className="cc-modal-sub">{deleteTarget.originalName}</p>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setDeleteTarget(null)}
              >
                <X size={17} />
              </button>
            </div>
            <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>
              This will permanently remove <strong>{deleteTarget.originalName}</strong>{" "}
              from your CareConnect account and server storage.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-danger-soft"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalReportsPage;
