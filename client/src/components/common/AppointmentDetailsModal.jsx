import { X } from "lucide-react";
import { StatusBadge } from "./StateViews";
import { formatDateTime, formatShortDate } from "../../utils/formatters";
import "./AppointmentDetailsModal.css";

function AppointmentDetailsModal({ appointment, onClose }) {
  if (!appointment) return null;

  return (
    <div className="cc-modal-backdrop" onClick={onClose}>
      <div
        className="cc-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="apt-modal-title"
      >
        <div className="cc-modal-header">
          <div>
            <h3 id="apt-modal-title">Appointment Details</h3>
            <p className="cc-modal-sub">
              {appointment.appointmentId}
              {appointment.bookingToken ? ` · Token: ${appointment.bookingToken}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="cc-icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={17} />
          </button>
        </div>

        <div className="cc-apt-detail-top">
          <div>
            <span className="cc-detail-label">Doctor</span>
            <strong>{appointment.doctor?.name || "Assigned at Hospital"}</strong>
            <span className="cc-detail-muted">
              {appointment.doctor?.specialization || appointment.department}
            </span>
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        <div className="cc-apt-detail-grid">
          <div className="cc-detail-item">
            <span>Hospital</span>
            <strong>{appointment.hospital}</strong>
          </div>
          <div className="cc-detail-item">
            <span>Department</span>
            <strong>{appointment.department}</strong>
          </div>
          <div className="cc-detail-item">
            <span>Appointment Date</span>
            <strong>{formatShortDate(appointment.appointmentDate)}</strong>
          </div>
          <div className="cc-detail-item">
            <span>Time Slot</span>
            <strong>{appointment.timeSlot}</strong>
          </div>
          <div className="cc-detail-item">
            <span>Consultation Type</span>
            <strong>{appointment.appointmentType}</strong>
          </div>
          {appointment.gender && (
            <div className="cc-detail-item">
              <span>Gender / Age</span>
              <strong>
                {appointment.gender}
                {appointment.age != null ? ` · ${appointment.age} yrs` : ""}
              </strong>
            </div>
          )}
          {appointment.bloodGroup && (
            <div className="cc-detail-item">
              <span>Blood Group</span>
              <strong>{appointment.bloodGroup}</strong>
            </div>
          )}
          {(appointment.emergencyContactName ||
            appointment.emergencyContactPhone) && (
            <div className="cc-detail-item">
              <span>Emergency Contact</span>
              <strong>
                {[
                  appointment.emergencyContactName,
                  appointment.emergencyContactPhone
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </strong>
            </div>
          )}
          {appointment.address && (
            <div className="cc-detail-item">
              <span>Address</span>
              <strong>{appointment.address}</strong>
            </div>
          )}
          {appointment.attachedReportName && (
            <div className="cc-detail-item">
              <span>Attached Medical Report</span>
              <strong>{appointment.attachedReportName}</strong>
            </div>
          )}
        </div>

        <div className="cc-apt-detail-notes">
          <div className="cc-detail-block">
            <span>Reason for Visit</span>
            <p>{appointment.reason || "—"}</p>
          </div>

          {appointment.symptoms?.length > 0 && (
            <div className="cc-detail-block">
              <span>Selected Symptoms</span>
              <div className="cc-chip-row">
                {appointment.symptoms.map((sym) => (
                  <span key={sym} className="cc-badge cc-badge-primary">
                    {sym}
                  </span>
                ))}
              </div>
            </div>
          )}

          {appointment.previousMedicalHistory && (
            <div className="cc-detail-block">
              <span>Previous Medical History</span>
              <p>{appointment.previousMedicalHistory}</p>
            </div>
          )}

          {appointment.additionalNotes && (
            <div className="cc-detail-block">
              <span>Additional Notes</span>
              <p>{appointment.additionalNotes}</p>
            </div>
          )}

          <div className="cc-detail-footer">
            Booked on {formatDateTime(appointment.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetailsModal;
