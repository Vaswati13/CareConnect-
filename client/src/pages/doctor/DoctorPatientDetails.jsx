import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Droplet,
  Clock,
  Building2,
  ClipboardList,
  RefreshCw,
  FileText,
  FileImage,
  File,
  HeartPulse,
  Pill,
  AlertCircle,
  Activity,
  Stethoscope,
  Plus,
  Trash2,
  Save,
  Eye,
  Download,
  Printer,
  X,
  Scale,
  Thermometer,
  MessageSquarePlus,
  Share2,
  CheckCircle2,
  ShieldAlert,
  Send,
  Sparkles
} from "lucide-react";

import {
  doctorPatientsApi,
  doctorPrescriptionApi,
  doctorReportsApi,
  doctorFollowUpsApi,
  doctorReferralsApi
} from "../../services/api";
import {
  downloadPrescriptionPdf,
  printPrescription
} from "../../utils/prescriptionPdf";
import "./DoctorPatientDetails.css";

function getTodayIsoLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDate(date) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatDateTime(date) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "Size unavailable";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getReadableFileType(mimeType) {
  if (!mimeType) return "FILE";
  if (mimeType === "application/pdf") return "PDF Document";
  if (mimeType === "image/jpeg") return "JPEG Image";
  if (mimeType === "image/png") return "PNG Image";
  return mimeType.split("/").pop()?.toUpperCase() || "FILE";
}

function DoctorPatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const loggedInDoctor = outletContext.doctor || {};

  // PATIENT CORE STATES
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [healthRecord, setHealthRecord] = useState(null);
  const [healthTracking, setHealthTracking] = useState([]);
  const [medicalReports, setMedicalReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // MEDICAL REPORT PREVIEW & DOWNLOAD STATES
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportPreviewUrl, setReportPreviewUrl] = useState("");
  const [reportPreviewLoading, setReportPreviewLoading] = useState(false);
  const [reportActionError, setReportActionError] = useState("");
  const [downloadingReportId, setDownloadingReportId] = useState("");

  // PRESCRIPTION STATES
  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [prescriptionSaving, setPrescriptionSaving] = useState(false);
  const [prescriptionError, setPrescriptionError] = useState("");
  const [prescriptionMessage, setPrescriptionMessage] = useState("");
  const [viewingPrescription, setViewingPrescription] = useState(null);

  const [prescriptionForm, setPrescriptionForm] = useState({
    appointmentId: "",
    diagnosis: "",
    generalInstructions: "",
    followUpDate: "",
    medicines: [
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: ""
      }
    ]
  });

  // FOLLOW-UP QUESTIONS STATES
  const [followUps, setFollowUps] = useState([]);
  const [followUpsLoading, setFollowUpsLoading] = useState(false);
  const [followUpSaving, setFollowUpSaving] = useState(false);
  const [followUpUpdatingId, setFollowUpUpdatingId] = useState("");
  const [followUpError, setFollowUpError] = useState("");
  const [followUpMessage, setFollowUpMessage] = useState("");
  const [followUpDraftQuestions, setFollowUpDraftQuestions] = useState([]);
  const [followUpGenerating, setFollowUpGenerating] = useState(false);
  const [followUpAiError, setFollowUpAiError] = useState("");
  const [followUpAiMessage, setFollowUpAiMessage] = useState("");
  const [followUpContextSources, setFollowUpContextSources] = useState(null);
  const [followUpForm, setFollowUpForm] = useState({
    question: "",
    category: "General",
    appointmentId: "",
    notes: ""
  });

  // REFERRAL MANAGEMENT STATES
  const [referrals, setReferrals] = useState([]);
  const [referralsLoading, setReferralsLoading] = useState(false);
  const [referralOptions, setReferralOptions] = useState({
    departments: [],
    doctors: []
  });
  const [referralSaving, setReferralSaving] = useState(false);
  const [referralUpdatingId, setReferralUpdatingId] = useState("");
  const [referralError, setReferralError] = useState("");
  const [referralMessage, setReferralMessage] = useState("");
  const [referralForm, setReferralForm] = useState({
    toDepartment: "",
    toDoctorId: "",
    toHospital: "",
    sourceAppointmentId: "",
    priority: "Routine",
    reason: "",
    notes: ""
  });

  const loadDetails = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError("");

        const response = await doctorPatientsApi.getPatientDetails(patientId);

        setPatient(response.data.patient || null);
        setAppointments(response.data.appointments || []);
        setHealthRecord(response.data.healthRecord || null);
        setHealthTracking(response.data.healthTracking || []);
        setMedicalReports(response.data.medicalReports || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load patient details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [patientId]
  );

  const loadPrescriptions = useCallback(async () => {
    try {
      setPrescriptionLoading(true);
      setPrescriptionError("");
      const response =
        await doctorPrescriptionApi.getPatientPrescriptions(patientId);
      setPrescriptions(response.data.prescriptions || []);
    } catch (err) {
      setPrescriptionError(
        err.response?.data?.message || "Unable to load prescription history."
      );
    } finally {
      setPrescriptionLoading(false);
    }
  }, [patientId]);

  const loadFollowUps = useCallback(async () => {
    try {
      setFollowUpsLoading(true);
      setFollowUpError("");
      const response = await doctorFollowUpsApi.getByPatient(patientId);
      setFollowUps(response.data.followUpQuestions || []);
    } catch (err) {
      setFollowUpError(
        err.response?.data?.message || "Unable to load follow-up questions."
      );
    } finally {
      setFollowUpsLoading(false);
    }
  }, [patientId]);

  const loadReferrals = useCallback(async () => {
    try {
      setReferralsLoading(true);
      setReferralError("");
      const response = await doctorReferralsApi.getByPatient(patientId);
      setReferrals(response.data.referrals || []);
    } catch (err) {
      setReferralError(
        err.response?.data?.message || "Unable to load patient referrals."
      );
    } finally {
      setReferralsLoading(false);
    }
  }, [patientId]);

  const loadReferralOptions = useCallback(async () => {
    try {
      const response = await doctorReferralsApi.getOptions();
      setReferralOptions({
        departments: response.data.departments || [],
        doctors: response.data.doctors || []
      });
    } catch {
      // Non-blocking fallback handled gracefully
    }
  }, []);

  useEffect(() => {
    if (patientId) {
      loadDetails(false);
      loadPrescriptions();
      loadFollowUps();
      loadReferrals();
      loadReferralOptions();
    }
  }, [
    patientId,
    loadDetails,
    loadPrescriptions,
    loadFollowUps,
    loadReferrals,
    loadReferralOptions
  ]);

  // Cleanup preview blob URL on change or unmount
  useEffect(() => {
    return () => {
      if (reportPreviewUrl) {
        URL.revokeObjectURL(reportPreviewUrl);
      }
    };
  }, [reportPreviewUrl]);

  const handleRefreshAll = () => {
    loadDetails(true);
    loadPrescriptions();
    loadFollowUps();
    loadReferrals();
  };

  // REPORT VIEW & DOWNLOAD HANDLERS
  const closeReportPreview = () => {
    setSelectedReport(null);
    setReportActionError("");
    setReportPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
  };

  const handlePreviewReport = async (report) => {
    try {
      setSelectedReport(report);
      setReportPreviewLoading(true);
      setReportActionError("");

      const response = await doctorReportsApi.previewReport(report._id);
      const blob = new Blob([response.data], {
        type: report.mimeType || "application/octet-stream"
      });
      const url = URL.createObjectURL(blob);

      setReportPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setReportActionError(
        err.response?.data?.message || "Unable to preview this report."
      );
    } finally {
      setReportPreviewLoading(false);
    }
  };

  const handleDownloadReport = async (report) => {
    try {
      setDownloadingReportId(report._id);
      setReportActionError("");

      const response = await doctorReportsApi.downloadReport(report._id);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = report.originalName || "medical-report";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setReportActionError(
        err.response?.data?.message || "Unable to download this report."
      );
    } finally {
      setDownloadingReportId("");
    }
  };

  // PRESCRIPTION HANDLERS
  const handlePrescriptionChange = (e) => {
    const { name, value } = e.target;
    setPrescriptionForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMedicineChange = (index, e) => {
    const { name, value } = e.target;
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: prev.medicines.map((medicine, i) =>
        i === index ? { ...medicine, [name]: value } : medicine
      )
    }));
  };

  const addMedicine = () => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: [
        ...prev.medicines,
        {
          medicineName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: ""
        }
      ]
    }));
  };

  const removeMedicine = (index) => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index)
    }));
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();

    try {
      setPrescriptionSaving(true);
      setPrescriptionError("");
      setPrescriptionMessage("");

      const payload = {
        patientId: patient?._id || patientId,
        appointmentId: prescriptionForm.appointmentId || undefined,
        diagnosis: prescriptionForm.diagnosis.trim(),
        medicines: prescriptionForm.medicines.map((medicine) => ({
          medicineName: medicine.medicineName.trim(),
          dosage: medicine.dosage.trim(),
          frequency: medicine.frequency.trim(),
          duration: medicine.duration.trim(),
          instructions: medicine.instructions.trim()
        })),
        generalInstructions: prescriptionForm.generalInstructions.trim(),
        followUpDate: prescriptionForm.followUpDate || null
      };

      const response = await doctorPrescriptionApi.create(payload);

      setPrescriptionMessage(
        response.data.message || "Prescription created successfully."
      );

      setPrescriptionForm({
        appointmentId: "",
        diagnosis: "",
        generalInstructions: "",
        followUpDate: "",
        medicines: [
          {
            medicineName: "",
            dosage: "",
            frequency: "",
            duration: "",
            instructions: ""
          }
        ]
      });

      await loadPrescriptions();
    } catch (err) {
      setPrescriptionError(
        err.response?.data?.message || "Unable to create prescription."
      );
    } finally {
      setPrescriptionSaving(false);
    }
  };

  // FOLLOW-UP QUESTION HANDLERS
  const handleGenerateFollowUpQuestions = async () => {
    try {
      setFollowUpGenerating(true);
      setFollowUpAiError("");
      setFollowUpAiMessage("");

      const response = await doctorFollowUpsApi.generate({
        patientId: patient?._id || patientId
      });

      setFollowUpDraftQuestions(response.data.questions || []);
      setFollowUpContextSources(response.data.contextSources || null);
      setFollowUpAiMessage(
        "Review and edit the AI-generated questions before approving and saving."
      );
    } catch (err) {
      setFollowUpAiError(
        err.response?.data?.message ||
          "Unable to generate follow-up questions."
      );
    } finally {
      setFollowUpGenerating(false);
    }
  };

  const handleSaveFollowUpDraft = async () => {
    const questions = followUpDraftQuestions.map((question) => question.trim());
    if (
      questions.length < 5 ||
      questions.length > 10 ||
      questions.some((question) => !question)
    ) {
      setFollowUpAiError("Keep 5 to 10 non-empty questions before saving.");
      return;
    }

    try {
      setFollowUpSaving(true);
      setFollowUpAiError("");
      setFollowUpAiMessage("");

      const response = await doctorFollowUpsApi.createBulk({
        patientId: patient?._id || patientId,
        appointmentId: followUpForm.appointmentId || undefined,
        category: followUpForm.category,
        questions
      });

      setFollowUpDraftQuestions([]);
      setFollowUpAiMessage(
        response.data.message || "Approved questions saved successfully."
      );
      await loadFollowUps();
    } catch (err) {
      setFollowUpAiError(
        err.response?.data?.message ||
          "Unable to save the approved follow-up questions."
      );
    } finally {
      setFollowUpSaving(false);
    }
  };

  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpForm.question.trim()) {
      setFollowUpError("Please enter a follow-up question.");
      return;
    }

    try {
      setFollowUpSaving(true);
      setFollowUpError("");
      setFollowUpMessage("");

      const response = await doctorFollowUpsApi.create({
        patientId: patient?._id || patientId,
        appointmentId: followUpForm.appointmentId || undefined,
        question: followUpForm.question.trim(),
        category: followUpForm.category,
        notes: followUpForm.notes.trim()
      });

      setFollowUpMessage(
        response.data.message || "Follow-up question saved successfully."
      );
      setFollowUpForm({
        question: "",
        category: "General",
        appointmentId: "",
        notes: ""
      });

      await loadFollowUps();
    } catch (err) {
      setFollowUpError(
        err.response?.data?.message || "Unable to save follow-up question."
      );
    } finally {
      setFollowUpSaving(false);
    }
  };

  const handleUpdateFollowUpStatus = async (questionId, status) => {
    try {
      setFollowUpUpdatingId(questionId);
      setFollowUpError("");
      await doctorFollowUpsApi.updateStatus(questionId, status);
      await loadFollowUps();
    } catch (err) {
      setFollowUpError(
        err.response?.data?.message || "Unable to update question status."
      );
    } finally {
      setFollowUpUpdatingId("");
    }
  };

  // REFERRAL HANDLERS
  const availableReferralDoctors = useMemo(() => {
    if (!referralForm.toDepartment) return referralOptions.doctors;
    const deptLower = referralForm.toDepartment.toLowerCase();
    const matching = referralOptions.doctors.filter(
      (doc) => doc.department?.toLowerCase() === deptLower
    );
    return matching.length > 0 ? matching : referralOptions.doctors;
  }, [referralOptions.doctors, referralForm.toDepartment]);

  const handleReferralDoctorSelect = (selectedDocId) => {
    const matched = referralOptions.doctors.find(
      (doc) => doc._id === selectedDocId
    );
    setReferralForm((prev) => ({
      ...prev,
      toDoctorId: selectedDocId,
      toDepartment: matched?.department || prev.toDepartment,
      toHospital: matched?.hospital || prev.toHospital
    }));
  };

  const handleCreateReferral = async (e) => {
    e.preventDefault();
    if (!referralForm.toDepartment.trim() && !referralForm.toDoctorId) {
      setReferralError("Please select a destination department or doctor.");
      return;
    }
    if (!referralForm.reason.trim()) {
      setReferralError("Please provide a referral reason.");
      return;
    }

    try {
      setReferralSaving(true);
      setReferralError("");
      setReferralMessage("");

      const response = await doctorReferralsApi.create({
        patientId: patient?._id || patientId,
        toDepartment: referralForm.toDepartment.trim(),
        toDoctorId: referralForm.toDoctorId || undefined,
        toHospital: referralForm.toHospital.trim(),
        sourceAppointmentId: referralForm.sourceAppointmentId || undefined,
        priority: referralForm.priority,
        reason: referralForm.reason.trim(),
        notes: referralForm.notes.trim()
      });

      setReferralMessage(
        response.data.message || "Patient referral created successfully."
      );
      setReferralForm({
        toDepartment: "",
        toDoctorId: "",
        toHospital: "",
        sourceAppointmentId: "",
        priority: "Routine",
        reason: "",
        notes: ""
      });

      await loadReferrals();
    } catch (err) {
      setReferralError(
        err.response?.data?.message || "Unable to create patient referral."
      );
    } finally {
      setReferralSaving(false);
    }
  };

  const handleCancelReferral = async (referralId) => {
    try {
      setReferralUpdatingId(referralId);
      setReferralError("");
      await doctorReferralsApi.updateStatus(referralId, "Cancelled");
      await loadReferrals();
    } catch (err) {
      setReferralError(
        err.response?.data?.message || "Unable to cancel referral."
      );
    } finally {
      setReferralUpdatingId("");
    }
  };

  // DERIVED CLINICAL DATA
  const appointmentHistories = useMemo(
    () =>
      appointments.filter(
        (apt) => apt.previousMedicalHistory && apt.previousMedicalHistory.trim()
      ),
    [appointments]
  );

  const latestVitals = healthTracking[0] || null;

  const sectionTabs = useMemo(
    () => [
      { id: "sec-profile", label: "Profile", icon: UserRound },
      { id: "sec-history", label: "Medical History", icon: HeartPulse },
      {
        id: "sec-reports",
        label: "Reports",
        count: medicalReports.length,
        icon: FileText
      },
      {
        id: "sec-vitals",
        label: "Health Records",
        count: healthTracking.length,
        icon: Activity
      },
      {
        id: "sec-appointments",
        label: "Appointments",
        count: appointments.length,
        icon: CalendarDays
      },
      {
        id: "sec-prescriptions",
        label: "e-Prescription",
        count: prescriptions.length,
        icon: Pill
      },
      {
        id: "sec-followups",
        label: "Follow-ups",
        count: followUps.length,
        icon: MessageSquarePlus
      },
      {
        id: "sec-referrals",
        label: "Referrals",
        count: referrals.length,
        icon: Share2
      }
    ],
    [
      medicalReports.length,
      healthTracking.length,
      appointments.length,
      prescriptions.length,
      followUps.length,
      referrals.length
    ]
  );

  const [activeSection, setActiveSection] = useState("sec-profile");

  useEffect(() => {
    if (loading || !patient || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const elements = sectionTabs
      .map((tab) => document.getElementById(tab.id))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading, patient, sectionTabs]);

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <div className="doctor-patient-details-page">
        <div className="patient-details-loading">
          <div className="patient-details-spinner" />
          <span>Loading patient clinical profile...</span>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="doctor-patient-details-page">
        <button
          type="button"
          className="patient-details-back"
          onClick={() => navigate("/doctor/patients")}
        >
          <ArrowLeft size={17} /> Back to My Patients
        </button>

        <div className="patient-details-error">
          <p>{error || "Patient details not found."}</p>
          <button type="button" onClick={() => loadDetails(false)}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-patient-details-page">
      {/* PAGE HEADER */}
      <div className="patient-details-page-header">
        <div className="patient-details-top-actions">
          <button
            type="button"
            className="patient-details-back"
            onClick={() => navigate("/doctor/patients")}
          >
            <ArrowLeft size={17} /> Back to My Patients
          </button>

          <button
            type="button"
            className="patient-details-refresh-top"
            onClick={handleRefreshAll}
            disabled={refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "patient-details-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh All"}
          </button>
        </div>

        <div className="patient-details-title-block">
          <span className="doctor-dashboard-eyebrow">
            DOCTOR PORTAL / PATIENT DETAILS
          </span>
          <h1>{patient.name}</h1>
          <p>
            Complete clinical overview, medical records, e-prescriptions,
            follow-up questions, and referrals.
          </p>
        </div>
      </div>

      {/* A. PATIENT PROFILE HERO */}
      <section id="sec-profile" className="patient-profile-section-wrap">
        <div className="patient-profile-card">
          <div className="patient-profile-identity">
            <div className="patient-profile-avatar">
              {patient.name?.charAt(0).toUpperCase() || "P"}
              <span className="patient-profile-status-dot" aria-hidden="true" />
            </div>

            <div className="patient-profile-main">
              <div className="patient-profile-badges">
                <span className="patient-id-pill">{patient.patientId}</span>
                {patient.bloodGroup && (
                  <span className="patient-blood-pill">
                    <Droplet size={13} />
                    Blood Group: {patient.bloodGroup}
                  </span>
                )}
                <span className="patient-assigned-pill">
                  <CheckCircle2 size={13} />
                  Assigned Care
                </span>
              </div>
              <h2>{patient.name}</h2>
              <p>
                {patient.age !== null && patient.age !== undefined
                  ? `${patient.age} yrs`
                  : "Age N/A"}{" "}
                · {patient.gender || "Gender N/A"} · Registered{" "}
                {formatDate(patient.createdAt)}
              </p>
            </div>
          </div>

          <div className="patient-hero-stats">
            <button
              type="button"
              className="patient-profile-count"
              onClick={() => scrollToSection("sec-appointments")}
            >
              <strong>{appointments.length}</strong>
              <span>Appointments</span>
            </button>
            <button
              type="button"
              className="patient-profile-count"
              onClick={() => scrollToSection("sec-reports")}
            >
              <strong>{medicalReports.length}</strong>
              <span>Reports</span>
            </button>
            <button
              type="button"
              className="patient-profile-count"
              onClick={() => scrollToSection("sec-vitals")}
            >
              <strong>{healthTracking.length}</strong>
              <span>Vitals</span>
            </button>
            <button
              type="button"
              className="patient-profile-count"
              onClick={() => scrollToSection("sec-prescriptions")}
            >
              <strong>{prescriptions.length}</strong>
              <span>Prescriptions</span>
            </button>
          </div>
        </div>

        {/* STICKY QUICK JUMP BAR */}
        <nav
          className="patient-section-jumpbar"
          aria-label="Patient record sections"
        >
          {sectionTabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                type="button"
                key={tab.id}
                className={`patient-jump-pill ${
                  activeSection === tab.id ? "active" : ""
                }`}
                onClick={() => scrollToSection(tab.id)}
              >
                <TabIcon size={14} />
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="patient-jump-count">{tab.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="patient-details-section">
          <div className="patient-details-section-heading">
            <span className="patient-section-icon-box">
              <UserRound size={19} />
            </span>
            <div>
              <h2>Patient Profile &amp; Contact Information</h2>
              <p className="patient-section-subtitle">
                Demographics, direct contact channels, and emergency contact
              </p>
            </div>
          </div>

          <div className="patient-information-grid">
            <div className="patient-information-item">
              <ClipboardList size={18} />
              <div>
                <span>Patient ID</span>
                <strong>{patient.patientId || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <UserRound size={18} />
              <div>
                <span>Full Name</span>
                <strong>{patient.name || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <CalendarDays size={18} />
              <div>
                <span>Age &amp; Gender</span>
                <strong>
                  {patient.age !== null && patient.age !== undefined
                    ? `${patient.age} years`
                    : "Age N/A"}{" "}
                  · {patient.gender || "Gender N/A"}
                </strong>
              </div>
            </div>

            <div className="patient-information-item">
              <Droplet size={18} />
              <div>
                <span>Blood Group</span>
                <strong>{patient.bloodGroup || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <Mail size={18} />
              <div>
                <span>Email Address</span>
                <strong>{patient.email || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <Phone size={18} />
              <div>
                <span>Phone Number</span>
                <strong>{patient.phone || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <Building2 size={18} />
              <div>
                <span>Address</span>
                <strong>{patient.address || "Not available"}</strong>
              </div>
            </div>

            <div className="patient-information-item">
              <ShieldAlert size={18} />
              <div>
                <span>Emergency Contact</span>
                <strong>
                  {patient.emergencyContactName || patient.emergencyContactPhone
                    ? `${patient.emergencyContactName || "Contact"}${
                        patient.emergencyContactPhone
                          ? ` (${patient.emergencyContactPhone})`
                          : ""
                      }`
                    : "Not provided"}
                </strong>
              </div>
            </div>

            <div className="patient-information-item">
              <Clock size={18} />
              <div>
                <span>Registered Since</span>
                <strong>{formatDate(patient.createdAt)}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. MEDICAL HISTORY */}
      <section className="patient-details-section" id="sec-history">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <HeartPulse size={19} />
          </span>
          <div>
            <h2>Medical History</h2>
            <p className="patient-section-subtitle">
              Recorded conditions, allergies, surgeries, and active medications
            </p>
          </div>
        </div>

        {!healthRecord && appointmentHistories.length === 0 ? (
          <div className="patient-history-empty">
            No medical history has been recorded for this patient yet.
          </div>
        ) : (
          <>
            {healthRecord && (
              <>
                <div className="patient-history-summary-grid">
                  <div className="patient-history-tile">
                    <span>Blood Group</span>
                    <strong>{healthRecord.bloodGroup || patient.bloodGroup || "—"}</strong>
                  </div>
                  <div className="patient-history-tile">
                    <span>Conditions</span>
                    <strong>{healthRecord.conditions?.length || 0}</strong>
                  </div>
                  <div className="patient-history-tile">
                    <span>Allergies</span>
                    <strong>{healthRecord.allergies?.length || 0}</strong>
                  </div>
                  <div className="patient-history-tile">
                    <span>Surgeries</span>
                    <strong>{healthRecord.surgeries?.length || 0}</strong>
                  </div>
                  <div className="patient-history-tile">
                    <span>Medications</span>
                    <strong>{healthRecord.medications?.length || 0}</strong>
                  </div>
                </div>

                <div className="patient-medical-history-content">
                  <div className="patient-medical-subsection">
                    <h3>
                      <Activity size={17} /> Existing Medical Conditions
                    </h3>
                    {healthRecord.conditions?.length ? (
                      <ul>
                        {healthRecord.conditions.map((item, index) => (
                          <li key={index}>
                            <strong>{item.name}</strong>
                            {item.diagnosedOn && (
                              <span> — Diagnosed: {formatDate(item.diagnosedOn)}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No conditions recorded.</p>
                    )}
                  </div>

                  <div className="patient-medical-subsection">
                    <h3>
                      <AlertCircle size={17} /> Allergies
                    </h3>
                    {healthRecord.allergies?.length ? (
                      <ul>
                        {healthRecord.allergies.map((item, index) => (
                          <li key={index}>
                            <strong>{item.name}</strong>
                            {item.reaction && (
                              <span> — Reaction: {item.reaction}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No allergies recorded.</p>
                    )}
                  </div>

                  <div className="patient-medical-subsection">
                    <h3>
                      <Stethoscope size={17} /> Previous Surgeries
                    </h3>
                    {healthRecord.surgeries?.length ? (
                      <ul>
                        {healthRecord.surgeries.map((item, index) => (
                          <li key={index}>
                            <strong>{item.name}</strong>
                            {item.date && (
                              <span> — Date: {formatDate(item.date)}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No surgeries recorded.</p>
                    )}
                  </div>

                  <div className="patient-medical-subsection">
                    <h3>
                      <Pill size={17} /> Current Medications
                    </h3>
                    {healthRecord.medications?.length ? (
                      <ul>
                        {healthRecord.medications.map((item, index) => (
                          <li key={index}>
                            <strong>{item.name}</strong>
                            {item.dosage && <span> — Dosage: {item.dosage}</span>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No current medications recorded.</p>
                    )}
                  </div>

                  <div className="patient-medical-subsection">
                    <h3>
                      <UserRound size={17} /> Family Medical History
                    </h3>
                    <p>
                      {healthRecord.familyHistory ||
                        "No family medical history recorded."}
                    </p>
                  </div>

                  <div className="patient-medical-subsection">
                    <h3>
                      <ClipboardList size={17} /> Additional Clinical Notes
                    </h3>
                    <p>
                      {healthRecord.additionalNotes || "No additional notes."}
                    </p>
                  </div>
                </div>
              </>
            )}

            {appointmentHistories.length > 0 && (
              <div className="patient-prev-history-block">
                <h3>
                  <ClipboardList size={16} /> Previous Medical History Reported in Appointments
                </h3>
                <div className="patient-prev-history-list">
                  {appointmentHistories.map((apt) => (
                    <div className="patient-prev-history-item" key={`hist-${apt._id}`}>
                      <div className="patient-prev-history-meta">
                        <strong>{apt.appointmentId}</strong>
                        <span>{formatDate(apt.appointmentDate)}</span>
                      </div>
                      <p>{apt.previousMedicalHistory}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* C. MEDICAL REPORTS */}
      <section className="patient-details-section" id="sec-reports">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <FileText size={19} />
          </span>
          <div>
            <h2>Medical Reports</h2>
            <p className="patient-section-subtitle">
              Uploaded lab diagnostics, imaging, and clinical documents
            </p>
          </div>
          <span className="patient-section-count-badge">
            {medicalReports.length} Files
          </span>
        </div>

        {reportActionError && !selectedReport && (
          <div className="prescription-error-message" style={{ marginBottom: 14 }}>
            {reportActionError}
          </div>
        )}

        {medicalReports.length === 0 ? (
          <div className="patient-history-empty">
            No medical reports uploaded by this patient.
          </div>
        ) : (
          <div className="patient-medical-reports-list">
            {medicalReports.map((report) => {
              const isImg = report.mimeType?.startsWith("image/");
              return (
                <div className="patient-medical-report-card" key={report._id}>
                  <div className="patient-report-left">
                    <div className="patient-report-icon">
                      {isImg ? <FileImage size={22} /> : <FileText size={22} />}
                    </div>

                    <div className="patient-report-info">
                      <strong>{report.originalName || "Medical Report"}</strong>
                      <div className="patient-report-meta-tags">
                        <span className="patient-report-type-badge">
                          {getReadableFileType(report.mimeType)}
                        </span>
                        <span>{formatFileSize(report.fileSize)}</span>
                        <span>Uploaded: {formatDateTime(report.createdAt)}</span>
                      </div>
                      <small>
                        MIME: {report.mimeType || "Unknown"} ·{" "}
                        {report.fileAvailable === false
                          ? "File missing on server storage"
                          : "Stored securely & ready to view"}
                      </small>
                    </div>
                  </div>

                  <div className="patient-report-actions">
                    <button
                      type="button"
                      className="patient-report-btn view"
                      onClick={() => handlePreviewReport(report)}
                      disabled={report.fileAvailable === false}
                    >
                      <Eye size={15} />
                      View
                    </button>

                    <button
                      type="button"
                      className="patient-report-btn download"
                      onClick={() => handleDownloadReport(report)}
                      disabled={
                        report.fileAvailable === false ||
                        downloadingReportId === report._id
                      }
                    >
                      <Download size={15} />
                      {downloadingReportId === report._id
                        ? "Saving..."
                        : "Download"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* D. HEALTH RECORDS (VITALS & CLINICAL INFORMATION) */}
      <section className="patient-details-section" id="sec-vitals">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <Activity size={19} />
          </span>
          <div>
            <h2>Health Records &amp; Vitals</h2>
            <p className="patient-section-subtitle">
              Latest physiological measurements and longitudinal vitals log
            </p>
          </div>
          <span className="patient-section-count-badge">
            {healthTracking.length} Recorded Entries
          </span>
        </div>

        {latestVitals ? (
          <>
            <div className="patient-vitals-grid">
              <div className="patient-vital-card">
                <div className="patient-vital-icon green">
                  <Scale size={18} />
                </div>
                <div>
                  <span>Weight</span>
                  <strong>
                    {latestVitals.weight != null
                      ? `${latestVitals.weight} kg`
                      : "—"}
                  </strong>
                </div>
              </div>

              <div className="patient-vital-card">
                <div className="patient-vital-icon blue">
                  <Activity size={18} />
                </div>
                <div>
                  <span>Blood Pressure</span>
                  <strong>
                    {latestVitals.systolicBP != null ||
                    latestVitals.diastolicBP != null
                      ? `${latestVitals.systolicBP ?? "—"}/${
                          latestVitals.diastolicBP ?? "—"
                        } mmHg`
                      : "—"}
                  </strong>
                </div>
              </div>

              <div className="patient-vital-card">
                <div className="patient-vital-icon rose">
                  <HeartPulse size={18} />
                </div>
                <div>
                  <span>Heart Rate</span>
                  <strong>
                    {latestVitals.heartRate != null
                      ? `${latestVitals.heartRate} BPM`
                      : "—"}
                  </strong>
                </div>
              </div>

              <div className="patient-vital-card">
                <div className="patient-vital-icon amber">
                  <Droplet size={18} />
                </div>
                <div>
                  <span>Blood Sugar</span>
                  <strong>
                    {latestVitals.bloodSugar != null
                      ? `${latestVitals.bloodSugar} mg/dL`
                      : "—"}
                  </strong>
                </div>
              </div>

              <div className="patient-vital-card">
                <div className="patient-vital-icon green">
                  <Thermometer size={18} />
                </div>
                <div>
                  <span>Temperature</span>
                  <strong>
                    {latestVitals.temperature != null
                      ? `${latestVitals.temperature} °C`
                      : "—"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="patient-vitals-table-wrap">
              <table className="patient-vitals-table">
                <thead>
                  <tr>
                    <th>Recorded At</th>
                    <th>Weight</th>
                    <th>Blood Pressure</th>
                    <th>Heart Rate</th>
                    <th>Blood Sugar</th>
                    <th>Temperature</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {healthTracking.map((entry) => (
                    <tr key={entry._id}>
                      <td>{formatDateTime(entry.recordedAt)}</td>
                      <td>{entry.weight != null ? `${entry.weight} kg` : "—"}</td>
                      <td>
                        {entry.systolicBP != null || entry.diastolicBP != null
                          ? `${entry.systolicBP ?? "—"}/${
                              entry.diastolicBP ?? "—"
                            } mmHg`
                          : "—"}
                      </td>
                      <td>
                        {entry.heartRate != null ? `${entry.heartRate} BPM` : "—"}
                      </td>
                      <td>
                        {entry.bloodSugar != null
                          ? `${entry.bloodSugar} mg/dL`
                          : "—"}
                      </td>
                      <td>
                        {entry.temperature != null
                          ? `${entry.temperature} °C`
                          : "—"}
                      </td>
                      <td>{entry.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="patient-history-empty">
            No vitals measurements have been recorded by this patient yet.
          </div>
        )}
      </section>

      {/* E. APPOINTMENT HISTORY */}
      <section className="patient-details-section" id="sec-appointments">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <ClipboardList size={19} />
          </span>
          <div>
            <h2>Appointment History</h2>
            <p className="patient-section-subtitle">
              Past and upcoming consultations, symptoms, and visit notes
            </p>
          </div>
          <span className="patient-section-count-badge">
            {appointments.length} Visits
          </span>
        </div>

        {appointments.length === 0 ? (
          <div className="patient-history-empty">
            No appointment history available.
          </div>
        ) : (
          <div className="patient-details-appointments">
            {appointments.map((appointment) => (
              <div
                className="patient-details-appointment-card"
                key={appointment._id}
              >
                <div className="patient-appointment-card-top">
                  <div>
                    <strong>{appointment.appointmentId}</strong>
                    <span
                      className={`patient-appointment-status status-${(
                        appointment.status || "pending"
                      ).toLowerCase()}`}
                    >
                      {appointment.status}
                    </span>
                    {appointment.queueToken && (
                      <span className="patient-queue-pill">
                        Token: {appointment.queueToken} ({appointment.queueStatus})
                      </span>
                    )}
                  </div>

                  <span className="patient-type-pill">
                    {appointment.appointmentType}
                  </span>
                </div>

                <div className="patient-appointment-card-info">
                  <span>
                    <Stethoscope size={15} />
                    <span>
                      <strong>Doctor:</strong>{" "}
                      {appointment.doctor?.name ||
                        loggedInDoctor.name ||
                        "Assigned Doctor"}
                    </span>
                  </span>

                  <span>
                    <Building2 size={15} />
                    <span>
                      <strong>Hospital:</strong>{" "}
                      {appointment.hospital ||
                        appointment.doctor?.hospital ||
                        "—"}
                    </span>
                  </span>

                  <span>
                    <ClipboardList size={15} />
                    <span>
                      <strong>Department:</strong> {appointment.department || "—"}
                    </span>
                  </span>

                  <span>
                    <CalendarDays size={15} />
                    <span>
                      <strong>Date &amp; Time:</strong>{" "}
                      {formatDate(appointment.appointmentDate)} ·{" "}
                      {appointment.timeSlot || "—"}
                    </span>
                  </span>
                </div>

                <div className="patient-appointment-reason">
                  <span>Reason for Visit</span>
                  <p>{appointment.reason || "Not provided"}</p>

                  {appointment.symptoms?.length > 0 && (
                    <div className="patient-appointment-symptoms">
                      <span>Symptoms:</span>{" "}
                      {appointment.symptoms.join(", ")}
                    </div>
                  )}

                  {appointment.additionalNotes && (
                    <div className="patient-appointment-notes">
                      <span>Notes:</span> {appointment.additionalNotes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* F. GENERATE E-PRESCRIPTION */}
      <section className="patient-details-section" id="sec-prescriptions">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <Pill size={19} />
          </span>
          <div>
            <h2>Generate e-Prescription</h2>
            <p className="patient-section-subtitle">
              Issue digital prescriptions and manage medication history
            </p>
          </div>
          <span className="patient-section-count-badge">
            {prescriptions.length} Issued
          </span>
        </div>

        <div className="prescription-form-container">
          <h3>Create New e-Prescription</h3>

          <form onSubmit={handleCreatePrescription}>
            <div className="prescription-form-grid">
              <div className="prescription-form-group">
                <label>Related Appointment</label>
                <select
                  name="appointmentId"
                  value={prescriptionForm.appointmentId}
                  onChange={handlePrescriptionChange}
                >
                  <option value="">Select Appointment (Optional)</option>
                  {appointments.map((appointment) => (
                    <option key={appointment._id} value={appointment._id}>
                      {appointment.appointmentId} —{" "}
                      {formatDate(appointment.appointmentDate)} (
                      {appointment.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="prescription-form-group">
                <label>Diagnosis / Clinical Assessment</label>
                <input
                  type="text"
                  name="diagnosis"
                  value={prescriptionForm.diagnosis}
                  onChange={handlePrescriptionChange}
                  placeholder="Enter diagnosis or clinical assessment"
                />
              </div>
            </div>

            <div className="prescription-medicines-heading">
              <h3>Medicines</h3>
              <button
                type="button"
                onClick={addMedicine}
                className="prescription-add-button"
              >
                <Plus size={16} />
                Add Medicine
              </button>
            </div>

            {prescriptionForm.medicines.map((medicine, index) => (
              <div className="prescription-medicine-card" key={index}>
                <div className="prescription-medicine-top">
                  <h4>Medicine {index + 1}</h4>

                  {prescriptionForm.medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="prescription-remove-button"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  )}
                </div>

                <div className="prescription-form-grid">
                  <div className="prescription-form-group">
                    <label>Medicine Name *</label>
                    <input
                      type="text"
                      name="medicineName"
                      value={medicine.medicineName}
                      onChange={(e) => handleMedicineChange(index, e)}
                      placeholder="e.g., Amoxicillin 500mg"
                      required
                    />
                  </div>

                  <div className="prescription-form-group">
                    <label>Dosage *</label>
                    <input
                      type="text"
                      name="dosage"
                      value={medicine.dosage}
                      onChange={(e) => handleMedicineChange(index, e)}
                      placeholder="e.g., 1 tablet / 500 mg"
                      required
                    />
                  </div>

                  <div className="prescription-form-group">
                    <label>Frequency *</label>
                    <input
                      type="text"
                      name="frequency"
                      value={medicine.frequency}
                      onChange={(e) => handleMedicineChange(index, e)}
                      placeholder="e.g., Twice daily (1-0-1)"
                      required
                    />
                  </div>

                  <div className="prescription-form-group">
                    <label>Duration *</label>
                    <input
                      type="text"
                      name="duration"
                      value={medicine.duration}
                      onChange={(e) => handleMedicineChange(index, e)}
                      placeholder="e.g., 5 days"
                      required
                    />
                  </div>

                  <div className="prescription-form-group prescription-full-width">
                    <label>Medicine Instructions</label>
                    <input
                      type="text"
                      name="instructions"
                      value={medicine.instructions}
                      onChange={(e) => handleMedicineChange(index, e)}
                      placeholder="e.g., Take after meals with warm water"
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="prescription-form-grid">
              <div className="prescription-form-group">
                <label>Follow-up Date</label>
                <input
                  type="date"
                  name="followUpDate"
                  min={getTodayIsoLocal()}
                  value={prescriptionForm.followUpDate}
                  onChange={handlePrescriptionChange}
                />
              </div>

              <div className="prescription-form-group prescription-full-width">
                <label>Advice &amp; General Instructions</label>
                <textarea
                  name="generalInstructions"
                  value={prescriptionForm.generalInstructions}
                  onChange={handlePrescriptionChange}
                  placeholder="Enter dietary advice, lifestyle guidance, or general instructions..."
                  rows="3"
                />
              </div>
            </div>

            {prescriptionError && (
              <div className="prescription-error-message">
                {prescriptionError}
              </div>
            )}

            {prescriptionMessage && (
              <div className="prescription-success-message">
                {prescriptionMessage}
              </div>
            )}

            <button
              type="submit"
              className="prescription-save-button"
              disabled={prescriptionSaving}
              style={{ marginTop: 14 }}
            >
              <Save size={17} />
              {prescriptionSaving ? "Saving e-Prescription..." : "Save e-Prescription"}
            </button>
          </form>
        </div>

        {/* PRESCRIPTION HISTORY */}
        <div className="prescription-history-container">
          <div className="prescription-history-title-row">
            <h3>Prescription History</h3>
            <span>{prescriptions.length} saved</span>
          </div>

          {prescriptionLoading ? (
            <p className="prescription-empty">Loading prescription history...</p>
          ) : prescriptions.length === 0 ? (
            <p className="prescription-empty">
              No prescriptions available for this patient yet.
            </p>
          ) : (
            prescriptions.map((prescription) => (
              <div className="prescription-history-card" key={prescription._id}>
                <div className="prescription-history-header">
                  <div>
                    <strong>{prescription.prescriptionId}</strong>
                    <span>
                      Issued {formatDateTime(prescription.createdAt)} ·{" "}
                      {prescription.doctor?.name || loggedInDoctor.name || "Doctor"}
                      {prescription.appointment?.appointmentId
                        ? ` · Appt ${prescription.appointment.appointmentId}`
                        : ""}
                    </span>
                  </div>

                  <div className="prescription-history-actions">
                    <span className="prescription-status">
                      {prescription.status}
                    </span>

                    <button
                      type="button"
                      className="rx-action-btn"
                      onClick={() => setViewingPrescription(prescription)}
                      title="View e-Prescription"
                    >
                      <Eye size={14} />
                      View
                    </button>

                    <button
                      type="button"
                      className="rx-action-btn"
                      onClick={() =>
                        printPrescription(prescription, patient, loggedInDoctor)
                      }
                      title="Print e-Prescription"
                    >
                      <Printer size={14} />
                      Print
                    </button>

                    <button
                      type="button"
                      className="rx-action-btn primary"
                      onClick={() =>
                        downloadPrescriptionPdf(
                          prescription,
                          patient,
                          loggedInDoctor
                        )
                      }
                      title="Download PDF"
                    >
                      <Download size={14} />
                      Download PDF
                    </button>
                  </div>
                </div>

                <p>
                  <strong>Diagnosis:</strong>{" "}
                  {prescription.diagnosis || "Not provided"}
                </p>

                <h4>Medicines ({prescription.medicines?.length || 0})</h4>

                {prescription.medicines?.map((medicine, idx) => (
                  <div
                    className="prescription-history-medicine"
                    key={medicine._id || idx}
                  >
                    <strong>{medicine.medicineName}</strong>
                    <div className="rx-medicine-specs">
                      <span>Dosage: {medicine.dosage}</span>
                      <span>Frequency: {medicine.frequency}</span>
                      <span>Duration: {medicine.duration}</span>
                    </div>
                    {medicine.instructions && (
                      <span>Instructions: {medicine.instructions}</span>
                    )}
                  </div>
                ))}

                {prescription.generalInstructions && (
                  <p>
                    <strong>Advice &amp; General Instructions:</strong>{" "}
                    {prescription.generalInstructions}
                  </p>
                )}

                {prescription.followUpDate && (
                  <p>
                    <strong>Follow-up Date:</strong>{" "}
                    {formatDate(prescription.followUpDate)}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* G. FOLLOW-UP QUESTIONS */}
      <section className="patient-details-section" id="sec-followups">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <MessageSquarePlus size={19} />
          </span>
          <div>
            <h2>Follow-up Questions</h2>
            <p className="patient-section-subtitle">
              AI-assisted and clinician-authored check-in prompts for the patient
            </p>
          </div>
          <span className="patient-section-count-badge">
            {followUps.length} Saved
          </span>
        </div>

        <div className="followup-ai-card">
          <div className="followup-ai-heading">
            <span className="followup-ai-icon">
              <Sparkles size={19} />
            </span>
            <div>
              <h3>AI Follow-up Question Assistant</h3>
              <p>
                Drafts questions using this patient&apos;s health record,
                symptoms, recent vitals, appointments, and available medical
                reports.
              </p>
            </div>
          </div>

          <p className="followup-ai-disclaimer">
            Questions are drafts for clinician review only. AI does not provide
            diagnoses or prescriptions.
          </p>

          <div className="followup-ai-options">
            <div className="prescription-form-group">
              <label htmlFor="ai-followup-category">Question Category</label>
              <select
                id="ai-followup-category"
                value={followUpForm.category}
                onChange={(event) =>
                  setFollowUpForm((previous) => ({
                    ...previous,
                    category: event.target.value
                  }))
                }
              >
                <option value="General">General</option>
                <option value="Symptoms">Symptoms</option>
                <option value="Medication">Medication</option>
                <option value="Recovery">Recovery</option>
                <option value="Diagnostics">Diagnostics</option>
              </select>
            </div>
            <div className="prescription-form-group">
              <label htmlFor="ai-followup-appointment">
                Related Appointment
              </label>
              <select
                id="ai-followup-appointment"
                value={followUpForm.appointmentId}
                onChange={(event) =>
                  setFollowUpForm((previous) => ({
                    ...previous,
                    appointmentId: event.target.value
                  }))
                }
              >
                <option value="">General / Not linked to an appointment</option>
                {appointments.map((appointment) => (
                  <option key={appointment._id} value={appointment._id}>
                    {appointment.appointmentId} —{" "}
                    {formatDate(appointment.appointmentDate)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="followup-ai-controls">
            <button
              type="button"
              className="followup-ai-generate"
              onClick={handleGenerateFollowUpQuestions}
              disabled={followUpGenerating || followUpSaving}
            >
              <Sparkles size={16} />
              {followUpGenerating
                ? "Reviewing patient history..."
                : followUpDraftQuestions.length
                ? "Regenerate Questions"
                : "Generate Questions"}
            </button>
            {followUpDraftQuestions.length > 0 && (
              <span className="followup-ai-draft-count">
                {followUpDraftQuestions.length} editable drafts
              </span>
            )}
          </div>

          {followUpGenerating && (
            <p className="followup-ai-progress" role="status">
              Reviewing available clinical history and reports...
            </p>
          )}

          {followUpContextSources && (
            <p className="followup-ai-sources">
              Context reviewed:{" "}
              {followUpContextSources.hasHealthRecord ? "health record" : "no health record"},{" "}
              {followUpContextSources.symptomAssessmentCount} symptom assessments,{" "}
              {followUpContextSources.healthTrackingCount} vital records,{" "}
              {followUpContextSources.medicalReportsIncluded} medical reports,
              and {followUpContextSources.appointmentCount} appointments.
              {followUpContextSources.medicalReportsOmitted > 0 &&
                ` ${followUpContextSources.medicalReportsOmitted} report(s) could not be included.`}
            </p>
          )}

          {followUpAiError && (
            <div className="prescription-error-message" role="alert">
              {followUpAiError}
            </div>
          )}
          {followUpAiMessage && (
            <div className="prescription-success-message" role="status">
              {followUpAiMessage}
            </div>
          )}

          {followUpDraftQuestions.length > 0 && (
            <div className="followup-ai-drafts">
              {followUpDraftQuestions.map((question, index) => (
                <label
                  className="followup-ai-draft"
                  key={`followup-draft-${index}`}
                >
                  <span>{index + 1}</span>
                  <textarea
                    value={question}
                    maxLength={1000}
                    rows={2}
                    aria-label={`Edit follow-up question ${index + 1}`}
                    onChange={(event) =>
                      setFollowUpDraftQuestions((previous) =>
                        previous.map((item, itemIndex) =>
                          itemIndex === index ? event.target.value : item
                        )
                      )
                    }
                  />
                </label>
              ))}

              <div className="followup-ai-approval">
                <p>
                  Approving saves the edited questions to this patient&apos;s
                  record under the selected category and appointment.
                </p>
                <button
                  type="button"
                  className="prescription-save-button"
                  onClick={handleSaveFollowUpDraft}
                  disabled={followUpSaving || followUpGenerating}
                >
                  <CheckCircle2 size={16} />
                  {followUpSaving
                    ? "Saving Approved Questions..."
                    : `Approve & Save ${followUpDraftQuestions.length} Questions`}
                </button>
              </div>
            </div>
          )}
        </div>

        <form className="clinical-subform-card" onSubmit={handleCreateFollowUp}>
          <h3>Add Follow-up Question for {patient.name}</h3>

          <div className="prescription-form-grid">
            <div className="prescription-form-group">
              <label>Category</label>
              <select
                value={followUpForm.category}
                onChange={(e) =>
                  setFollowUpForm((prev) => ({
                    ...prev,
                    category: e.target.value
                  }))
                }
              >
                <option value="General">General</option>
                <option value="Symptoms">Symptoms</option>
                <option value="Medication">Medication</option>
                <option value="Recovery">Recovery</option>
                <option value="Diagnostics">Diagnostics</option>
              </select>
            </div>

            <div className="prescription-form-group">
              <label>Related Appointment (Optional)</label>
              <select
                value={followUpForm.appointmentId}
                onChange={(e) =>
                  setFollowUpForm((prev) => ({
                    ...prev,
                    appointmentId: e.target.value
                  }))
                }
              >
                <option value="">General / Not linked to an appointment</option>
                {appointments.map((apt) => (
                  <option key={apt._id} value={apt._id}>
                    {apt.appointmentId} — {formatDate(apt.appointmentDate)}
                  </option>
                ))}
              </select>
            </div>

            <div className="prescription-form-group prescription-full-width">
              <label>Follow-up Question *</label>
              <textarea
                value={followUpForm.question}
                onChange={(e) =>
                  setFollowUpForm((prev) => ({
                    ...prev,
                    question: e.target.value
                  }))
                }
                placeholder="e.g., Has your fever subsided after 48 hours of starting medication? Are you experiencing any side effects?"
                rows="3"
                required
              />
            </div>

            <div className="prescription-form-group prescription-full-width">
              <label>Clinical Context / Notes (Optional)</label>
              <input
                type="text"
                value={followUpForm.notes}
                onChange={(e) =>
                  setFollowUpForm((prev) => ({
                    ...prev,
                    notes: e.target.value
                  }))
                }
                placeholder="Optional reminder or context for follow-up review"
              />
            </div>
          </div>

          {followUpError && (
            <div className="prescription-error-message">{followUpError}</div>
          )}
          {followUpMessage && (
            <div className="prescription-success-message">
              {followUpMessage}
            </div>
          )}

          <button
            type="submit"
            className="prescription-save-button"
            disabled={followUpSaving}
            style={{ marginTop: 14 }}
          >
            <Plus size={16} />
            {followUpSaving ? "Saving Question..." : "Add Follow-up Question"}
          </button>
        </form>

        <div className="clinical-saved-list">
          <h3>Saved Follow-up Questions</h3>

          {followUpsLoading ? (
            <p className="prescription-empty">Loading follow-up questions...</p>
          ) : followUps.length === 0 ? (
            <p className="prescription-empty">
              No follow-up questions added for this patient yet.
            </p>
          ) : (
            <div className="followup-cards-list">
              {followUps.map((item) => (
                <div className="followup-card" key={item._id}>
                  <div className="followup-card-top">
                    <div className="followup-card-meta">
                      <strong>{item.questionId}</strong>
                      <span className="followup-category-badge">
                        {item.category || "General"}
                      </span>
                      {item.appointment?.appointmentId && (
                        <span className="followup-appt-badge">
                          Appt: {item.appointment.appointmentId}
                        </span>
                      )}
                    </div>

                    <span
                      className={`followup-status-badge status-${(
                        item.status || "pending"
                      ).toLowerCase()}`}
                    >
                      {item.status || "Pending"}
                    </span>
                  </div>

                  <p className="followup-question-text">{item.question}</p>

                  {item.notes && (
                    <p className="followup-notes-text">
                      <strong>Notes:</strong> {item.notes}
                    </p>
                  )}

                  {item.answer && (
                    <div className="followup-answer-box">
                      <strong>Patient Response:</strong>
                      <p>{item.answer}</p>
                    </div>
                  )}

                  <div className="followup-card-footer">
                    <small>Added on {formatDateTime(item.createdAt)}</small>

                    <div className="followup-status-actions">
                      {item.status !== "Reviewed" && (
                        <button
                          type="button"
                          className="rx-action-btn"
                          disabled={followUpUpdatingId === item._id}
                          onClick={() =>
                            handleUpdateFollowUpStatus(item._id, "Reviewed")
                          }
                        >
                          <CheckCircle2 size={13} />
                          Mark Reviewed
                        </button>
                      )}
                      {item.status !== "Closed" ? (
                        <button
                          type="button"
                          className="rx-action-btn"
                          disabled={followUpUpdatingId === item._id}
                          onClick={() =>
                            handleUpdateFollowUpStatus(item._id, "Closed")
                          }
                        >
                          Close
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="rx-action-btn"
                          disabled={followUpUpdatingId === item._id}
                          onClick={() =>
                            handleUpdateFollowUpStatus(item._id, "Pending")
                          }
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* H. REFERRAL MANAGEMENT */}
      <section className="patient-details-section" id="sec-referrals">
        <div className="patient-details-section-heading">
          <span className="patient-section-icon-box">
            <Share2 size={19} />
          </span>
          <div>
            <h2>Referral Management</h2>
            <p className="patient-section-subtitle">
              Coordinate specialist and inter-departmental transfers cleanly
            </p>
          </div>
          <span className="patient-section-count-badge">
            {referrals.length} Referrals
          </span>
        </div>

        <form className="clinical-subform-card" onSubmit={handleCreateReferral}>
          <h3>Refer Patient to Another Department or Doctor</h3>
          <p className="referral-preserve-note">
            Creating a referral preserves all existing appointments, health
            records, and medical reports intact.
          </p>

          <div className="prescription-form-grid">
            <div className="prescription-form-group">
              <label>Destination Department *</label>
              <select
                value={referralForm.toDepartment}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    toDepartment: e.target.value,
                    toDoctorId: ""
                  }))
                }
                required={!referralForm.toDoctorId}
              >
                <option value="">Select Destination Department</option>
                {referralOptions.departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="prescription-form-group">
              <label>Destination Doctor (Optional)</label>
              <select
                value={referralForm.toDoctorId}
                onChange={(e) => handleReferralDoctorSelect(e.target.value)}
              >
                <option value="">Any Specialist in Department</option>
                {availableReferralDoctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.department} ({doc.hospital})
                  </option>
                ))}
              </select>
            </div>

            <div className="prescription-form-group">
              <label>Destination Hospital</label>
              <input
                type="text"
                value={referralForm.toHospital}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    toHospital: e.target.value
                  }))
                }
                placeholder={
                  loggedInDoctor.hospital || "Enter destination hospital"
                }
              />
            </div>

            <div className="prescription-form-group">
              <label>Priority</label>
              <select
                value={referralForm.priority}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    priority: e.target.value
                  }))
                }
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div className="prescription-form-group prescription-full-width">
              <label>Source Appointment (Optional)</label>
              <select
                value={referralForm.sourceAppointmentId}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    sourceAppointmentId: e.target.value
                  }))
                }
              >
                <option value="">Select Related Appointment (Optional)</option>
                {appointments.map((apt) => (
                  <option key={apt._id} value={apt._id}>
                    {apt.appointmentId} — {formatDate(apt.appointmentDate)} (
                    {apt.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="prescription-form-group prescription-full-width">
              <label>Referral Reason *</label>
              <textarea
                value={referralForm.reason}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    reason: e.target.value
                  }))
                }
                placeholder="Describe clinical reason for referral (e.g., persistent chest discomfort requiring cardiology evaluation)..."
                rows="3"
                required
              />
            </div>

            <div className="prescription-form-group prescription-full-width">
              <label>Referral Notes (Optional)</label>
              <textarea
                value={referralForm.notes}
                onChange={(e) =>
                  setReferralForm((prev) => ({
                    ...prev,
                    notes: e.target.value
                  }))
                }
                placeholder="Additional observations, recent test highlights, or precautions..."
                rows="2"
              />
            </div>
          </div>

          {referralError && (
            <div className="prescription-error-message">{referralError}</div>
          )}
          {referralMessage && (
            <div className="prescription-success-message">
              {referralMessage}
            </div>
          )}

          <button
            type="submit"
            className="prescription-save-button"
            disabled={referralSaving}
            style={{ marginTop: 14 }}
          >
            <Send size={16} />
            {referralSaving ? "Submitting Referral..." : "Submit Referral"}
          </button>
        </form>

        <div className="clinical-saved-list">
          <h3>Previous Referrals</h3>

          {referralsLoading ? (
            <p className="prescription-empty">Loading patient referrals...</p>
          ) : referrals.length === 0 ? (
            <p className="prescription-empty">
              No referrals created for this patient yet.
            </p>
          ) : (
            <div className="referral-cards-list">
              {referrals.map((refItem) => (
                <div className="referral-card" key={refItem._id}>
                  <div className="referral-card-top">
                    <div className="referral-card-badges">
                      <strong>{refItem.referralId}</strong>
                      <span
                        className={`referral-priority-badge priority-${(
                          refItem.priority || "routine"
                        ).toLowerCase()}`}
                      >
                        {refItem.priority || "Routine"}
                      </span>
                    </div>

                    <span
                      className={`referral-status-badge status-${(
                        refItem.status || "pending"
                      ).toLowerCase()}`}
                    >
                      {refItem.status || "Pending"}
                    </span>
                  </div>

                  <div className="referral-route-grid">
                    <div>
                      <span>From</span>
                      <strong>
                        {refItem.referringDoctor?.name || "Doctor"} (
                        {refItem.fromDepartment || "Department"})
                      </strong>
                      <small>{refItem.fromHospital || "—"}</small>
                    </div>

                    <div>
                      <span>Referred To</span>
                      <strong>
                        {refItem.toDepartment}
                        {refItem.toDoctor?.name
                          ? ` — ${refItem.toDoctor.name}`
                          : " (Department Referral)"}
                      </strong>
                      <small>{refItem.toHospital || "—"}</small>
                    </div>
                  </div>

                  <div className="referral-details-body">
                    <p>
                      <strong>Reason:</strong> {refItem.reason}
                    </p>
                    {refItem.notes && (
                      <p>
                        <strong>Notes:</strong> {refItem.notes}
                      </p>
                    )}
                    {refItem.sourceAppointment?.appointmentId && (
                      <p>
                        <strong>Source Appointment:</strong>{" "}
                        {refItem.sourceAppointment.appointmentId} (
                        {formatDate(refItem.sourceAppointment.appointmentDate)})
                      </p>
                    )}
                  </div>

                  <div className="referral-card-footer">
                    <small>Referred on {formatDateTime(refItem.createdAt)}</small>

                    {refItem.status === "Pending" &&
                      refItem.referringDoctor?._id === loggedInDoctor._id && (
                        <button
                          type="button"
                          className="rx-action-btn danger"
                          disabled={referralUpdatingId === refItem._id}
                          onClick={() => handleCancelReferral(refItem._id)}
                        >
                          Cancel Referral
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REPORT PREVIEW MODAL */}
      {selectedReport && (
        <div
          className="doctor-modal-overlay"
          onClick={closeReportPreview}
        >
          <div
            className="doctor-report-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-modal-head">
              <div>
                <h3>Report Preview</h3>
                <p>{selectedReport.originalName}</p>
              </div>
              <div className="doctor-modal-head-actions">
                <button
                  type="button"
                  className="rx-action-btn primary"
                  onClick={() => handleDownloadReport(selectedReport)}
                >
                  <Download size={14} />
                  Download
                </button>
                <button
                  type="button"
                  className="doctor-modal-close-icon"
                  onClick={closeReportPreview}
                  aria-label="Close report preview"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="doctor-report-preview-body">
              {reportPreviewLoading ? (
                <div className="patient-details-loading">
                  <div className="patient-details-spinner" />
                  <span>Loading medical report...</span>
                </div>
              ) : reportActionError ? (
                <div className="patient-history-empty">
                  <AlertCircle size={28} />
                  <p>{reportActionError}</p>
                </div>
              ) : reportPreviewUrl &&
                selectedReport.mimeType === "application/pdf" ? (
                <iframe
                  src={reportPreviewUrl}
                  title={selectedReport.originalName}
                />
              ) : reportPreviewUrl &&
                selectedReport.mimeType?.startsWith("image/") ? (
                <img
                  src={reportPreviewUrl}
                  alt={selectedReport.originalName}
                />
              ) : (
                <div className="patient-history-empty">
                  <File size={32} />
                  <p>Preview unavailable for this file format.</p>
                  <button
                    type="button"
                    className="rx-action-btn primary"
                    onClick={() => handleDownloadReport(selectedReport)}
                  >
                    <Download size={15} /> Download Report
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* E-PRESCRIPTION VIEW MODAL */}
      {viewingPrescription && (
        <div
          className="doctor-modal-overlay"
          onClick={() => setViewingPrescription(null)}
        >
          <div
            className="doctor-rx-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="doctor-modal-head">
              <div>
                <h3>Digital e-Prescription</h3>
                <p>
                  {viewingPrescription.prescriptionId} · Issued{" "}
                  {formatDateTime(viewingPrescription.createdAt)}
                </p>
              </div>
              <div className="doctor-modal-head-actions">
                <button
                  type="button"
                  className="rx-action-btn"
                  onClick={() =>
                    printPrescription(
                      viewingPrescription,
                      patient,
                      loggedInDoctor
                    )
                  }
                >
                  <Printer size={14} />
                  Print
                </button>
                <button
                  type="button"
                  className="rx-action-btn primary"
                  onClick={() =>
                    downloadPrescriptionPdf(
                      viewingPrescription,
                      patient,
                      loggedInDoctor
                    )
                  }
                >
                  <Download size={14} />
                  Download PDF
                </button>
                <button
                  type="button"
                  className="doctor-modal-close-icon"
                  onClick={() => setViewingPrescription(null)}
                  aria-label="Close prescription preview"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="rx-modal-content">
              <div className="rx-modal-parties">
                <div className="rx-modal-party-box">
                  <span>PRESCRIBING DOCTOR</span>
                  <strong>
                    {viewingPrescription.doctor?.name || loggedInDoctor.name}
                  </strong>
                  <small>
                    ID:{" "}
                    {viewingPrescription.doctor?.doctorId ||
                      loggedInDoctor.doctorId ||
                      "—"}
                  </small>
                  <small>
                    {viewingPrescription.doctor?.department ||
                      loggedInDoctor.department ||
                      "—"}{" "}
                    ·{" "}
                    {viewingPrescription.doctor?.specialization ||
                      loggedInDoctor.specialization ||
                      "—"}
                  </small>
                  <small>
                    {viewingPrescription.doctor?.hospital ||
                      loggedInDoctor.hospital ||
                      "—"}
                  </small>
                </div>

                <div className="rx-modal-party-box">
                  <span>PATIENT DETAILS</span>
                  <strong>
                    {viewingPrescription.patient?.name || patient.name}
                  </strong>
                  <small>
                    Patient ID:{" "}
                    {viewingPrescription.patient?.patientId || patient.patientId}
                  </small>
                  <small>
                    Age / Gender:{" "}
                    {viewingPrescription.patient?.age ?? patient.age ?? "—"} yrs
                    {" / "}
                    {viewingPrescription.patient?.gender ||
                      patient.gender ||
                      "—"}
                  </small>
                  <small>
                    Appointment:{" "}
                    {viewingPrescription.appointment?.appointmentId ||
                      "General Consultation"}
                  </small>
                </div>
              </div>

              <div className="rx-modal-block">
                <span>DIAGNOSIS / CLINICAL ASSESSMENT</span>
                <p>{viewingPrescription.diagnosis || "Not specified"}</p>
              </div>

              <div className="rx-modal-table-wrap">
                <table className="rx-modal-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Medicine</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Duration</th>
                      <th>Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingPrescription.medicines || []).map((med, i) => (
                      <tr key={med._id || i}>
                        <td>{i + 1}</td>
                        <td>
                          <strong>{med.medicineName}</strong>
                        </td>
                        <td>{med.dosage}</td>
                        <td>{med.frequency}</td>
                        <td>{med.duration}</td>
                        <td>{med.instructions || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {viewingPrescription.generalInstructions && (
                <div className="rx-modal-block">
                  <span>ADVICE &amp; GENERAL INSTRUCTIONS</span>
                  <p>{viewingPrescription.generalInstructions}</p>
                </div>
              )}

              <div className="rx-modal-footer-meta">
                <span>
                  <strong>Recommended Follow-up:</strong>{" "}
                  {viewingPrescription.followUpDate
                    ? formatDate(viewingPrescription.followUpDate)
                    : "As advised"}
                </span>
                <span className="prescription-status">
                  {viewingPrescription.status || "Active"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorPatientDetails;
