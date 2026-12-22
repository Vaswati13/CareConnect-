import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Languages,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  Mic,
  MicOff,
  Phone,
  Plus,
  Sparkles,
  Square,
  Stethoscope,
  Ticket,
  UserRound,
  Video,
  X
} from "lucide-react";
import {
  aiApi,
  appointmentsApi,
  authApi,
  doctorsApi,
  hospitalsApi
} from "../services/api";
import {
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatusBadge
} from "../components/common/StateViews";
import AppointmentDetailsModal from "../components/common/AppointmentDetailsModal";
import { formatShortDate, getApiErrorMessage } from "../utils/formatters";
import "./BookAppointmentPage.css";

const WIZARD_STEPS = [
  { id: 1, title: "Patient Details", subtitle: "Basic info" },
  { id: 2, title: "Hospital & Dept", subtitle: "Location & care" },
  { id: 3, title: "Symptoms & Voice", subtitle: "Describe & speak" },
  { id: 4, title: "Schedule & Confirm", subtitle: "Doctor, date & slot" }
];

const DEFAULT_TIME_SLOTS = [
  "09:00 AM - 09:30 AM",
  "10:00 AM - 10:30 AM",
  "11:00 AM - 11:30 AM",
  "12:00 PM - 12:30 PM",
  "02:00 PM - 02:30 PM",
  "03:00 PM - 03:30 PM",
  "04:00 PM - 04:30 PM",
  "05:00 PM - 05:30 PM"
];

const VOICE_LANGUAGES = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "Hindi (हिन्दी)" },
  { code: "or-IN", label: "Odia (ଓଡ଼ିଆ)" }
];

const GENDER_OPTIONS = ["Female", "Male", "Other", "Prefer not to say"];

const WAVE_BAR_COUNT = 16;
const DEMO_HOSPITAL_NAME = "SUM Ultimate Medicare";
const DEMO_DEPARTMENT_NAME = "General Medicine";

function filterDemoHospitals(hospitals) {
  return hospitals.filter(
    (hospital) =>
      hospital.name?.trim().toLowerCase() === DEMO_HOSPITAL_NAME.toLowerCase()
  );
}

function getTomorrowIsoDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function generateClientRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function BookAppointmentPage() {
  const { patient, onPatientUpdated } = useOutletContext();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Patient basic details (Section 1)
  const [patientForm, setPatientForm] = useState({
    name: patient?.name || "",
    address: patient?.address || "",
    age: patient?.age != null ? String(patient.age) : "",
    gender: patient?.gender || "",
    phone: patient?.phone || "",
    email: patient?.email || ""
  });

  // Hospitals, departments & doctors (Sections 2, 3, 7)
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    hospital: "",
    department: "",
    doctorId: "",
    appointmentDate: "",
    timeSlot: "",
    appointmentType: "In-person",
    symptoms: [],
    reason: "",
    additionalNotes: ""
  });

  const [minDate] = useState(() => getTomorrowIsoDate());

  // Department-specific symptom suggestions (Section 4)
  const [deptSuggestions, setDeptSuggestions] = useState([]);
  const [loadingDeptSymptoms, setLoadingDeptSymptoms] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiQuestions, setAiQuestions] = useState([]);
  const [suggestionSource, setSuggestionSource] = useState("structured");
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState("");
  const [customSymptom, setCustomSymptom] = useState("");

  // Multilingual voice input (Sections 5 & 6)
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [interimSpeech, setInterimSpeech] = useState("");
  const [lastOriginalSpeech, setLastOriginalSpeech] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [waveformBars, setWaveformBars] = useState(() =>
    Array.from({ length: WAVE_BAR_COUNT }, () => 20)
  );

  const recognitionRef = useRef(null);
  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const finalSpeechRef = useRef("");
  const interimSpeechRef = useRef("");

  // Submission & confirmation (Section 8)
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [clientRequestId, setClientRequestId] = useState(() =>
    generateClientRequestId()
  );
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [bookedAppointment, setBookedAppointment] = useState(null);
  const [viewingBookedModal, setViewingBookedModal] = useState(null);

  const loadInitialData = useCallback(async () => {
    try {
      setLoadingInitial(true);
      setError("");

      const [profileRes, hospitalsRes] = await Promise.allSettled([
        authApi.getProfile(),
        hospitalsApi.getHospitals()
      ]);

      if (profileRes.status === "fulfilled" && profileRes.value.data?.patient) {
        const p = profileRes.value.data.patient;
        setPatientForm({
          name: p.name || "",
          address: p.address || "",
          age: p.age != null ? String(p.age) : "",
          gender: p.gender || "",
          phone: p.phone || "",
          email: p.email || ""
        });
        if (onPatientUpdated) {
          onPatientUpdated(p);
        }
      }

      if (hospitalsRes.status === "fulfilled") {
        setHospitals(filterDemoHospitals(hospitalsRes.value.data.hospitals || []));
      } else {
        setError(
          getApiErrorMessage(
            hospitalsRes.reason,
            "Unable to load hospitals from CareConnect database."
          )
        );
      }
    } finally {
      setLoadingInitial(false);
    }
  }, [onPatientUpdated]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      authApi.getProfile(),
      hospitalsApi.getHospitals()
    ])
      .then(([profileRes, hospitalsRes]) => {
        if (!active) return;

        if (profileRes.status === "fulfilled" && profileRes.value.data?.patient) {
          const p = profileRes.value.data.patient;
          setPatientForm({
            name: p.name || "",
            address: p.address || "",
            age: p.age != null ? String(p.age) : "",
            gender: p.gender || "",
            phone: p.phone || "",
            email: p.email || ""
          });
          if (onPatientUpdated) {
            onPatientUpdated(p);
          }
        }

        if (hospitalsRes.status === "fulfilled") {
          setHospitals(filterDemoHospitals(hospitalsRes.value.data.hospitals || []));
        } else {
          setError(
            getApiErrorMessage(
              hospitalsRes.reason,
              "Unable to load hospitals from CareConnect database."
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [onPatientUpdated]);

  // Cleanup voice recognition & audio meter on unmount
  const stopAudioMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setWaveformBars(Array.from({ length: WAVE_BAR_COUNT }, () => 20));
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
      stopAudioMeter();
    };
  }, [stopAudioMeter]);

  const startAudioMeter = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from({ length: WAVE_BAR_COUNT }, (_, idx) => {
          const val = dataArray[idx % dataArray.length] || 0;
          return Math.max(18, Math.min(100, Math.round((val / 255) * 100)));
        });
        setWaveformBars(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Visual meter is optional; SpeechRecognition handles permission errors
    }
  }, []);

  // Selected hospital & available departments
  const selectedHospital = useMemo(
    () => hospitals.find((h) => h.name === bookingForm.hospital) || null,
    [hospitals, bookingForm.hospital]
  );

  const availableDepartments = useMemo(() => {
    if (!selectedHospital) return [];
    return (selectedHospital.departments || []).filter(
      (department) =>
        department.trim().toLowerCase() === DEMO_DEPARTMENT_NAME.toLowerCase()
    );
  }, [selectedHospital]);

  const supportedConsultationModes = useMemo(() => {
    if (selectedHospital?.consultationModes?.length) {
      return selectedHospital.consultationModes;
    }
    return ["In-person", "Online"];
  }, [selectedHospital]);

  // Fetch department-specific symptom suggestions whenever department changes
  useEffect(() => {
    if (!bookingForm.department) {
      return;
    }

    let active = true;

    aiApi
      .getDepartmentSymptoms(bookingForm.department)
      .then((res) => {
        if (!active) return;
        setDeptSuggestions(res.data.suggestions || []);
        setAiConfigured(Boolean(res.data.aiConfigured));
        setSuggestionSource(res.data.source || "structured");
      })
      .catch(() => {
        if (active) {
          setDeptSuggestions([]);
        }
      })
      .finally(() => {
        if (active) setLoadingDeptSymptoms(false);
      });

    return () => {
      active = false;
    };
  }, [bookingForm.department]);

  // Fetch real doctors for selected hospital + department
  useEffect(() => {
    if (!bookingForm.hospital || !bookingForm.department) {
      return;
    }

    let active = true;

    doctorsApi
      .getDoctors({
        hospital: bookingForm.hospital,
        department: bookingForm.department
      })
      .then((res) => {
        if (active) {
          setDoctors(res.data.doctors || []);
        }
      })
      .catch(() => {
        if (active) setDoctors([]);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [bookingForm.hospital, bookingForm.department]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d._id === bookingForm.doctorId) || null,
    [doctors, bookingForm.doctorId]
  );

  const availableTimeSlots = useMemo(() => {
    if (selectedDoctor && Array.isArray(selectedDoctor.timeSlots) && selectedDoctor.timeSlots.length > 0) {
      return selectedDoctor.timeSlots;
    }
    return selectedDoctor ? DEFAULT_TIME_SLOTS : [];
  }, [selectedDoctor]);

  const combinedSymptomOptions = useMemo(() => {
    const merged = [...deptSuggestions];
    aiSuggestions.forEach((sym) => {
      if (!merged.some((item) => item.toLowerCase() === sym.toLowerCase())) {
        merged.push(sym);
      }
    });
    return merged;
  }, [deptSuggestions, aiSuggestions]);

  // Handlers
  const handlePatientFieldChange = (e) => {
    const { name, value } = e.target;
    setPatientForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  };

  const handleHospitalChange = (hospitalName) => {
    const found = hospitals.find((h) => h.name === hospitalName);
    const nextModes = found?.consultationModes?.length
      ? found.consultationModes
      : ["In-person", "Online"];

    setBookingForm((prev) => ({
      ...prev,
      hospital: hospitalName,
      department: "",
      doctorId: "",
      timeSlot: "",
      symptoms: [],
      appointmentType: nextModes.includes(prev.appointmentType)
        ? prev.appointmentType
        : nextModes[0]
    }));
    setDoctors([]);
    setLoadingDoctors(false);
    setDeptSuggestions([]);
    setLoadingDeptSymptoms(false);
    setAiSuggestions([]);
    setAiQuestions([]);
    setAiNotice("");
    setFieldErrors((prev) => ({ ...prev, hospital: "", department: "", doctorId: "" }));
    setError("");
  };

  const handleDepartmentChange = (deptName) => {
    setBookingForm((prev) => ({
      ...prev,
      department: deptName,
      doctorId: "",
      timeSlot: "",
      symptoms: []
    }));
    if (deptName) {
      setLoadingDeptSymptoms(true);
      if (bookingForm.hospital) setLoadingDoctors(true);
    } else {
      setDeptSuggestions([]);
      setLoadingDeptSymptoms(false);
      setDoctors([]);
      setLoadingDoctors(false);
    }
    setAiSuggestions([]);
    setAiQuestions([]);
    setAiNotice("");
    setFieldErrors((prev) => ({ ...prev, department: "", doctorId: "" }));
    setError("");
  };

  const toggleSymptom = (symptom) => {
    setBookingForm((prev) => {
      const exists = prev.symptoms.includes(symptom);
      return {
        ...prev,
        symptoms: exists
          ? prev.symptoms.filter((s) => s !== symptom)
          : [...prev.symptoms, symptom]
      };
    });
    setFieldErrors((prev) => ({ ...prev, symptoms: "" }));
    setError("");
  };

  const handleAddCustomSymptom = () => {
    const clean = customSymptom.trim();
    if (!clean) return;
    setBookingForm((prev) => {
      if (prev.symptoms.some((s) => s.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        symptoms: [...prev.symptoms, clean]
      };
    });
    setCustomSymptom("");
    setFieldErrors((prev) => ({ ...prev, symptoms: "" }));
  };

  const handleInsertSelectedSymptomsToText = () => {
    if (bookingForm.symptoms.length === 0) return;
    const summaryText = `Experiencing ${bookingForm.symptoms.join(", ")}.`;
    setBookingForm((prev) => ({
      ...prev,
      reason: prev.reason.trim()
        ? `${prev.reason.trim()} ${summaryText}`
        : summaryText
    }));
  };

  const handleGetAiSuggestions = async () => {
    if (!bookingForm.department) return;
    try {
      setAiLoading(true);
      setAiNotice("");
      const res = await aiApi.suggestSymptoms({
        department: bookingForm.department,
        description: bookingForm.reason.trim(),
        selectedSymptoms: bookingForm.symptoms
      });

      const {
        relatedSymptoms = [],
        followUpQuestions = [],
        source = "structured",
        aiConfigured: configured = false,
        aiError: serverAiError = "",
        message = ""
      } = res.data;

      setSuggestionSource(source);
      setAiConfigured(Boolean(configured));
      setAiSuggestions(relatedSymptoms);
      setAiQuestions(followUpQuestions);

      if (serverAiError) {
        setAiNotice(serverAiError);
      } else if (source === "structured" && message) {
        setAiNotice(message);
      }
    } catch (err) {
      setAiNotice(
        getApiErrorMessage(
          err,
          "Unable to fetch additional symptom suggestions right now."
        )
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Voice Recognition & Translation (Sections 5 & 6)
  const appendEnglishTextToSymptoms = useCallback((englishText) => {
    const clean = englishText.trim();
    if (!clean) return;
    setBookingForm((prev) => ({
      ...prev,
      reason: prev.reason.trim() ? `${prev.reason.trim()} ${clean}` : clean
    }));
    setFieldErrors((prev) => ({ ...prev, symptoms: "" }));
  }, []);

  const processCapturedSpeech = useCallback(
    async (spokenText, langCode) => {
      const cleanSpoken = spokenText.trim();
      if (!cleanSpoken) return;

      if (langCode === "en-IN") {
        setLastOriginalSpeech("");
        appendEnglishTextToSymptoms(cleanSpoken);
        setVoiceStatus(
          "English speech added to your symptom description. You can edit it below."
        );
        return;
      }

      const langLabel = langCode === "hi-IN" ? "Hindi" : "Odia";
      try {
        setIsTranslating(true);
        setVoiceError("");
        setVoiceStatus(`Translating ${langLabel} speech into English...`);

        const response = await aiApi.translateSymptoms({
          text: cleanSpoken,
          sourceLanguage: langCode
        });

        const translated = response.data?.translatedText?.trim();
        if (!response.data?.success || !translated) {
          setLastOriginalSpeech(cleanSpoken);
          setVoiceStatus("");
          setVoiceError(
            `${langLabel} translation did not return valid English text. Please try speaking again or type your symptoms manually.`
          );
          return;
        }

        setLastOriginalSpeech(cleanSpoken);
        appendEnglishTextToSymptoms(translated);
        setVoiceStatus(
          `${langLabel} speech translated into English and added to Describe Your Symptoms. You may edit it freely.`
        );
      } catch (err) {
        setLastOriginalSpeech(cleanSpoken);
        setVoiceStatus("");
        setVoiceError(
          getApiErrorMessage(
            err,
            `Failed to translate ${langLabel} speech to English. Translation did not succeed—please retry or type manually.`
          )
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [appendEnglishTextToSymptoms]
  );

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice recognition is unavailable in this browser. Please use Google Chrome or Microsoft Edge, or type your symptoms manually."
      );
      return;
    }

    setVoiceError("");
    setVoiceStatus("Starting microphone...");
    setInterimSpeech("");

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLanguage;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    finalSpeechRef.current = "";
    interimSpeechRef.current = "";
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsRecording(true);
      setVoiceStatus("Listening... Speak clearly, then click Stop Recording.");
      startAudioMeter();
    };

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) {
          finalChunk += `${piece} `;
        } else {
          interimChunk += piece;
        }
      }

      if (finalChunk.trim()) {
        finalSpeechRef.current = `${finalSpeechRef.current} ${finalChunk.trim()}`.trim();
      }
      interimSpeechRef.current = interimChunk.trim();
      setInterimSpeech(
        [finalSpeechRef.current, interimSpeechRef.current]
          .filter(Boolean)
          .join(" ")
      );
    };

    recognition.onerror = (event) => {
      setIsRecording(false);
      stopAudioMeter();
      setVoiceStatus("");

      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        setVoiceError(
          "Microphone permission was denied. Please allow microphone access in your browser settings to use voice input."
        );
      } else if (event.error === "audio-capture") {
        setVoiceError(
          "No working microphone was detected on this device. Please check your microphone or type manually."
        );
      } else if (event.error === "no-speech") {
        setVoiceError(
          "No speech was detected. Please speak closer to the microphone and try again."
        );
      } else if (event.error === "language-not-supported") {
        setVoiceError(
          "Your browser's speech engine does not support this language directly. Try English or type your symptoms manually."
        );
      } else if (event.error !== "aborted") {
        setVoiceError(
          "Speech recognition encountered an issue. Please try again or type manually."
        );
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
      stopAudioMeter();
      const captured = (
        finalSpeechRef.current || interimSpeechRef.current
      ).trim();
      finalSpeechRef.current = "";
      interimSpeechRef.current = "";
      setInterimSpeech("");

      if (captured) {
        processCapturedSpeech(captured, voiceLanguage);
      } else {
        setVoiceStatus((prev) =>
          prev.startsWith("Listening") ? "Recording stopped." : prev
        );
      }
    };

    try {
      recognition.start();
    } catch {
      setIsRecording(false);
      stopAudioMeter();
      setVoiceError("Unable to start microphone session. Please try again.");
    }
  };

  const stopRecording = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      setIsRecording(false);
      stopAudioMeter();
    }
  };

  // Validation per step
  const validateStep1 = () => {
    const errs = {};
    const name = patientForm.name.trim();
    const address = patientForm.address.trim();
    const ageNum = patientForm.age === "" ? NaN : Number(patientForm.age);
    const phone = patientForm.phone.trim();
    const email = patientForm.email.trim().toLowerCase();

    if (name.length < 2) {
      errs.name = "Full Name must contain at least 2 characters.";
    }
    if (!address) {
      errs.address = "Complete Address is required.";
    }
    if (!Number.isFinite(ageNum) || ageNum < 0 || ageNum > 130) {
      errs.age = "Enter a valid age between 0 and 130.";
    }
    if (!GENDER_OPTIONS.includes(patientForm.gender)) {
      errs.gender = "Please select your gender.";
    }
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      errs.phone = "Enter a valid phone number (10–15 digits).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "Enter a valid email address.";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted patient details before continuing.");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!bookingForm.hospital) {
      errs.hospital = "Please select a hospital from the dropdown.";
    }
    if (!bookingForm.department) {
      errs.department = "Please select a department for the chosen hospital.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please select both a hospital and a department to continue.");
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (bookingForm.symptoms.length === 0 && !bookingForm.reason.trim()) {
      setFieldErrors({
        symptoms:
          "Select at least one symptom or describe your symptoms in the text area."
      });
      setError(
        "Please select suggested symptoms or describe your symptoms before continuing."
      );
      return false;
    }
    setFieldErrors({});
    return true;
  };

  const validateStep4 = () => {
    const errs = {};
    if (!bookingForm.doctorId) {
      errs.doctorId = "Please select a doctor for your chosen department.";
    }
    if (!bookingForm.appointmentDate) {
      errs.appointmentDate = "Please select a future appointment date.";
    } else if (bookingForm.appointmentDate < minDate) {
      errs.appointmentDate = "Appointment date must be a future date.";
    }
    if (!bookingForm.timeSlot) {
      errs.timeSlot = "Please select an available time slot.";
    }
    if (!bookingForm.appointmentType) {
      errs.appointmentType = "Please choose an appointment type.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please complete all required appointment scheduling details.");
      return false;
    }
    return true;
  };

  const handleNext = async () => {
    setError("");
    if (step === 1) {
      if (!validateStep1()) return;
      try {
        setSavingProfile(true);
        const res = await authApi.updateProfile({
          name: patientForm.name.trim(),
          address: patientForm.address.trim(),
          age: Number(patientForm.age),
          gender: patientForm.gender,
          phone: patientForm.phone.trim(),
          email: patientForm.email.trim().toLowerCase()
        });
        if (res.data?.patient && onPatientUpdated) {
          onPatientUpdated(res.data.patient);
        }
        setStep(2);
      } catch (err) {
        setError(
          getApiErrorMessage(
            err,
            "Unable to save updated patient profile details."
          )
        );
      } finally {
        setSavingProfile(false);
      }
      return;
    }

    if (step === 2 && validateStep2()) {
      setStep(3);
      return;
    }
    if (step === 3 && validateStep3()) {
      if (isRecording) stopRecording();
      setStep(4);
    }
  };

  const handleBack = () => {
    setError("");
    setFieldErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleConfirmBooking = async () => {
    if (submittingRef.current) return;
    setError("");

    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!validateStep3()) {
      setStep(3);
      return;
    }
    if (!validateStep4()) {
      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);

      const payload = {
        name: patientForm.name.trim(),
        address: patientForm.address.trim(),
        age: Number(patientForm.age),
        gender: patientForm.gender,
        phone: patientForm.phone.trim(),
        email: patientForm.email.trim().toLowerCase(),
        hospital: bookingForm.hospital,
        department: bookingForm.department,
        doctorId: bookingForm.doctorId,
        appointmentDate: bookingForm.appointmentDate,
        timeSlot: bookingForm.timeSlot,
        appointmentType: bookingForm.appointmentType,
        symptoms: bookingForm.symptoms,
        reason:
          bookingForm.reason.trim() ||
          `Symptoms: ${bookingForm.symptoms.join(", ")}`,
        additionalNotes: bookingForm.additionalNotes.trim(),
        clientRequestId
      };

      const response = await appointmentsApi.bookAppointment(payload);

      if (response.data?.patient && onPatientUpdated) {
        onPatientUpdated(response.data.patient);
      }

      setBookedAppointment(response.data.appointment);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Unable to confirm appointment booking.")
      );
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  const handleStartAnotherBooking = () => {
    setBookedAppointment(null);
    setViewingBookedModal(null);
    setBookingForm({
      hospital: "",
      department: "",
      doctorId: "",
      appointmentDate: "",
      timeSlot: "",
      appointmentType: "In-person",
      symptoms: [],
      reason: "",
      additionalNotes: ""
    });
    setDoctors([]);
    setAiSuggestions([]);
    setAiQuestions([]);
    setAiNotice("");
    setVoiceStatus("");
    setVoiceError("");
    setLastOriginalSpeech("");
    setError("");
    setFieldErrors({});
    setClientRequestId(generateClientRequestId());
    setStep(1);
  };

  if (loadingInitial) {
    return (
      <LoadingState
        message="Loading your CareConnect profile and hospital directory..."
        rows={5}
      />
    );
  }

  // SECTION 8: Booking Confirmation Screen
  if (bookedAppointment) {
    const confirmedPatientName =
      bookedAppointment.patient?.name || patientForm.name || patient?.name;
    const confirmedPatientId =
      bookedAppointment.patient?.patientId || patient?.patientId || "—";

    return (
      <div className="cc-page">
        <PageHeader
          title="Appointment Confirmed"
          subtitle="Your booking and permanent Patient ID are saved in CareConnect."
        />

        <div className="cc-card cc-card-padded cc-booking-confirmed-box">
          <div className="cc-confirmed-icon">
            <CheckCircle2 size={34} />
          </div>

          <h2>Appointment Booked Successfully!</h2>
          <p>
            Please keep your Appointment ID and Booking Token handy for your
            consultation.
          </p>

          <div className="cc-confirmed-token-strip">
            <div className="cc-token-badge">
              <Ticket size={16} />
              <div>
                <span>Appointment Token</span>
                <strong>
                  {bookedAppointment.bookingToken ||
                    bookedAppointment.appointmentId}
                </strong>
              </div>
            </div>
            <div className="cc-token-badge secondary">
              <UserRound size={16} />
              <div>
                <span>Permanent Patient ID</span>
                <strong>{confirmedPatientId}</strong>
              </div>
            </div>
          </div>

          <div className="cc-confirmed-grid">
            <div>
              <span>Patient Name</span>
              <strong>{confirmedPatientName}</strong>
            </div>
            <div>
              <span>Patient ID</span>
              <strong>{confirmedPatientId}</strong>
            </div>
            <div>
              <span>Appointment ID / Token</span>
              <strong>
                {bookedAppointment.appointmentId}
                {bookedAppointment.bookingToken
                  ? ` · ${bookedAppointment.bookingToken}`
                  : ""}
              </strong>
            </div>
            <div>
              <span>Hospital</span>
              <strong>{bookedAppointment.hospital}</strong>
            </div>
            <div>
              <span>Department</span>
              <strong>{bookedAppointment.department}</strong>
            </div>
            {bookedAppointment.doctor?.name && (
              <div>
                <span>Doctor</span>
                <strong>{bookedAppointment.doctor.name}</strong>
              </div>
            )}
            <div>
              <span>Appointment Date</span>
              <strong>{formatShortDate(bookedAppointment.appointmentDate)}</strong>
            </div>
            <div>
              <span>Time Slot</span>
              <strong>{bookedAppointment.timeSlot}</strong>
            </div>
            <div>
              <span>Appointment Type</span>
              <strong>{bookedAppointment.appointmentType}</strong>
            </div>
            <div>
              <span>Booking Status</span>
              <div style={{ marginTop: 4 }}>
                <StatusBadge status={bookedAppointment.status} />
              </div>
            </div>
          </div>

          <div className="cc-confirmed-actions">
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => navigate("/dashboard")}
            >
              <LayoutDashboard size={16} />
              Return to Patient Dashboard
            </button>

            <button
              type="button"
              className="cc-btn cc-btn-soft"
              onClick={() => setViewingBookedModal(bookedAppointment)}
            >
              <Eye size={16} />
              View Booked Appointment
            </button>

            <button
              type="button"
              className="cc-btn cc-btn-secondary"
              onClick={() => navigate("/upcoming-appointments")}
            >
              Go to Upcoming Appointments
            </button>

            <button
              type="button"
              className="cc-btn cc-btn-secondary"
              onClick={handleStartAnotherBooking}
            >
              <CalendarPlus size={16} />
              Book Another
            </button>
          </div>
        </div>

        <AppointmentDetailsModal
          appointment={viewingBookedModal}
          onClose={() => setViewingBookedModal(null)}
        />
      </div>
    );
  }

  return (
    <div className="cc-page">
      <PageHeader
        title="Book Appointment"
        subtitle="Complete your patient details, choose a hospital & department, describe symptoms by text or voice, and confirm your appointment."
      />

      <ErrorBanner message={error} onRetry={loadInitialData} />

      {/* Progress Stepper */}
      <div className="cc-card cc-wizard-stepper" role="navigation" aria-label="Booking progress">
        {WIZARD_STEPS.map((item) => {
          const active = step === item.id;
          const completed = step > item.id;
          return (
            <button
              type="button"
              key={item.id}
              className={`cc-wizard-step ${active ? "active" : ""} ${
                completed ? "completed" : ""
              }`}
              onClick={() => {
                if (item.id < step) {
                  setError("");
                  setFieldErrors({});
                  setStep(item.id);
                }
              }}
              disabled={item.id > step}
            >
              <span className="cc-wizard-num">
                {completed ? <Check size={14} /> : item.id}
              </span>
              <span className="cc-wizard-text">
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
            </button>
          );
        })}
      </div>

      {/* STEP 1: SECTION 1 — Basic Patient Details */}
      {step === 1 && (
        <section className="cc-card cc-card-padded">
          <div className="cc-booking-sec-head">
            <span className="cc-step-num">1</span>
            <div style={{ flex: 1 }}>
              <h3>Basic Patient Details</h3>
              <p>
                Prefilled from your CareConnect profile. Review or update your
                information below—changes are saved directly to your existing
                account.
              </p>
            </div>
            {patient?.patientId && (
              <span className="cc-badge cc-badge-primary">
                Patient ID: {patient.patientId}
              </span>
            )}
          </div>

          <div className="cc-booking-grid-2">
            <div className="cc-field">
              <label className="cc-label" htmlFor="bk-full-name">
                Full Name <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <UserRound size={15} />
                <input
                  id="bk-full-name"
                  name="name"
                  type="text"
                  className={`cc-input cc-input-with-icon ${
                    fieldErrors.name ? "cc-input-error" : ""
                  }`}
                  value={patientForm.name}
                  onChange={handlePatientFieldChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
              {fieldErrors.name && (
                <span className="cc-field-error">{fieldErrors.name}</span>
              )}
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="bk-email">
                Email Address <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <Mail size={15} />
                <input
                  id="bk-email"
                  name="email"
                  type="email"
                  className={`cc-input cc-input-with-icon ${
                    fieldErrors.email ? "cc-input-error" : ""
                  }`}
                  value={patientForm.email}
                  onChange={handlePatientFieldChange}
                  placeholder="you@example.com"
                  required
                />
              </div>
              {fieldErrors.email && (
                <span className="cc-field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="bk-phone">
                Phone Number <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <Phone size={15} />
                <input
                  id="bk-phone"
                  name="phone"
                  type="tel"
                  className={`cc-input cc-input-with-icon ${
                    fieldErrors.phone ? "cc-input-error" : ""
                  }`}
                  value={patientForm.phone}
                  onChange={handlePatientFieldChange}
                  placeholder="10–15 digit phone number"
                  required
                />
              </div>
              {fieldErrors.phone && (
                <span className="cc-field-error">{fieldErrors.phone}</span>
              )}
            </div>

            <div className="cc-booking-grid-2-tight">
              <div className="cc-field">
                <label className="cc-label" htmlFor="bk-age">
                  Age <span className="cc-required">*</span>
                </label>
                <input
                  id="bk-age"
                  name="age"
                  type="number"
                  min="0"
                  max="130"
                  className={`cc-input ${
                    fieldErrors.age ? "cc-input-error" : ""
                  }`}
                  value={patientForm.age}
                  onChange={handlePatientFieldChange}
                  placeholder="Years"
                  required
                />
                {fieldErrors.age && (
                  <span className="cc-field-error">{fieldErrors.age}</span>
                )}
              </div>

              <div className="cc-field">
                <label className="cc-label" htmlFor="bk-gender">
                  Gender <span className="cc-required">*</span>
                </label>
                <select
                  id="bk-gender"
                  name="gender"
                  className={`cc-select ${
                    fieldErrors.gender ? "cc-input-error" : ""
                  }`}
                  value={patientForm.gender}
                  onChange={handlePatientFieldChange}
                  required
                >
                  <option value="">Select Gender</option>
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {fieldErrors.gender && (
                  <span className="cc-field-error">{fieldErrors.gender}</span>
                )}
              </div>
            </div>

            <div className="cc-field cc-field-span-2">
              <label className="cc-label" htmlFor="bk-address">
                Complete Address <span className="cc-required">*</span>
              </label>
              <div className="cc-input-icon-wrap">
                <MapPin size={15} />
                <input
                  id="bk-address"
                  name="address"
                  type="text"
                  className={`cc-input cc-input-with-icon ${
                    fieldErrors.address ? "cc-input-error" : ""
                  }`}
                  value={patientForm.address}
                  onChange={handlePatientFieldChange}
                  placeholder="House/Street, Locality, City, State, PIN"
                  required
                />
              </div>
              {fieldErrors.address && (
                <span className="cc-field-error">{fieldErrors.address}</span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: SECTIONS 2 & 3 — Select Hospital & Select Department */}
      {step === 2 && (
        <div className="cc-wizard-panel">
          {/* SECTION 2: Select Hospital */}
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">2</span>
              <div style={{ flex: 1 }}>
                <h3>Select Hospital</h3>
                <p>
                  Choose the hospital enabled for this project demonstration.
                </p>
              </div>
              <span className="cc-badge cc-badge-neutral">
                {hospitals.length} Available
              </span>
            </div>

            {hospitals.length === 0 ? (
              <div className="cc-alert cc-alert-info">
                <Info size={17} />
                <span>
                  No hospitals are currently available in the CareConnect
                  database. Please check back later or contact support.
                </span>
              </div>
            ) : (
              <>
                <div className="cc-field">
                  <label className="cc-label" htmlFor="bk-hospital-select">
                    Hospital <span className="cc-required">*</span>
                  </label>
                  <select
                    id="bk-hospital-select"
                    className={`cc-select ${
                      fieldErrors.hospital ? "cc-input-error" : ""
                    }`}
                    value={bookingForm.hospital}
                    onChange={(e) => handleHospitalChange(e.target.value)}
                  >
                    <option value="">-- Select a Hospital --</option>
                    {hospitals.map((h) => (
                      <option key={h._id || h.hospitalId} value={h.name}>
                        {h.name} ({h.city}, {h.state} · {h.type})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.hospital && (
                    <span className="cc-field-error">
                      {fieldErrors.hospital}
                    </span>
                  )}
                </div>

                {selectedHospital && (
                  <div className="cc-selected-hospital-banner" style={{ marginTop: 16, marginBottom: 0 }}>
                    <div>
                      <span className="cc-badge cc-badge-primary">
                        Selected Hospital
                      </span>
                      <h4>{selectedHospital.name}</h4>
                      <p>
                        <MapPin size={14} />
                        {selectedHospital.address} ({selectedHospital.city},{" "}
                        {selectedHospital.state})
                      </p>
                    </div>
                    <div className="cc-selected-hospital-badges">
                      <span
                        className={`cc-badge ${
                          selectedHospital.type === "Government"
                            ? "cc-badge-cyan"
                            : "cc-badge-primary"
                        }`}
                      >
                        {selectedHospital.type}
                      </span>
                      <span className="cc-badge cc-badge-neutral">
                        {availableDepartments.length} Departments
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* SECTION 3: Select Department */}
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">3</span>
              <div style={{ flex: 1 }}>
                <h3>Select Department</h3>
                <p>
                  {selectedHospital
                    ? `Showing departments available at ${selectedHospital.name}.`
                    : "Select a hospital above to view its available departments."}
                </p>
              </div>
            </div>

            {!selectedHospital ? (
              <div className="cc-alert cc-alert-info">
                <Info size={17} />
                <span>
                  Please select a hospital first to load its relevant
                  departments.
                </span>
              </div>
            ) : availableDepartments.length === 0 ? (
              <div className="cc-alert cc-alert-info">
                <Info size={17} />
                <span>
                  No demo departments are currently configured for{" "}
                  <strong>{selectedHospital.name}</strong>. Please contact
                  support for assistance.
                </span>
              </div>
            ) : (
              <div className="cc-field">
                <label className="cc-label" htmlFor="bk-department-select">
                  Department <span className="cc-required">*</span>
                </label>
                <select
                  id="bk-department-select"
                  className={`cc-select ${
                    fieldErrors.department ? "cc-input-error" : ""
                  }`}
                  value={bookingForm.department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                >
                  <option value="">-- Select a Department --</option>
                  {availableDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {fieldErrors.department && (
                  <span className="cc-field-error">
                    {fieldErrors.department}
                  </span>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* STEP 3: SECTIONS 4, 5 & 6 — Department Symptoms, Write Symptoms & Multilingual Voice Input */}
      {step === 3 && (
        <div className="cc-wizard-panel">
          {/* SECTION 4: Department-Specific Symptom Suggestions */}
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">4</span>
              <div style={{ flex: 1 }}>
                <h3>
                  Symptom Suggestions · {bookingForm.department}
                </h3>
                <p>
                  Select any common symptoms below or add your own to help
                  describe what you are experiencing.
                </p>
              </div>
              <button
                type="button"
                className="cc-btn cc-btn-soft cc-btn-sm"
                onClick={handleGetAiSuggestions}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <Loader2 size={14} className="cc-spin-icon" />
                ) : (
                  <Sparkles size={14} />
                )}
                {aiConfigured ? "AI Suggest More" : "Refresh Department Guide"}
              </button>
            </div>

            {loadingDeptSymptoms ? (
              <p className="cc-muted-note">
                Loading {bookingForm.department} symptom suggestions...
              </p>
            ) : (
              <>
                <div className="cc-suggestion-meta-row">
                  <span
                    className={`cc-badge ${
                      suggestionSource === "ai"
                        ? "cc-badge-primary"
                        : "cc-badge-cyan"
                    }`}
                  >
                    {suggestionSource === "ai"
                      ? "CareConnect AI Suggestions"
                      : `${bookingForm.department} Symptom Guide`}
                  </span>
                  <span className="cc-muted-note">
                    Click multiple symptoms to select or deselect
                  </span>
                </div>

                <div className="cc-symptom-chips" style={{ marginTop: 12 }}>
                  {combinedSymptomOptions.map((sym) => {
                    const selected = bookingForm.symptoms.includes(sym);
                    return (
                      <button
                        type="button"
                        key={sym}
                        className={`cc-symptom-chip ${selected ? "selected" : ""}`}
                        onClick={() => toggleSymptom(sym)}
                      >
                        {selected ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <Plus size={14} />
                        )}
                        <span>{sym}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <div className="cc-custom-symptom-inline" style={{ marginTop: 14 }}>
              <input
                type="text"
                className="cc-input"
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomSymptom();
                  }
                }}
                placeholder="Type another symptom and press Add..."
              />
              <button
                type="button"
                className="cc-btn cc-btn-secondary cc-btn-sm"
                onClick={handleAddCustomSymptom}
              >
                <Plus size={14} />
                Add Symptom
              </button>
            </div>

            {aiNotice && (
              <div className="cc-alert cc-alert-info" style={{ marginTop: 12 }}>
                <Info size={16} />
                <span>{aiNotice}</span>
              </div>
            )}

            {aiQuestions.length > 0 && (
              <div className="cc-booking-ai-panel">
                <div className="cc-booking-ai-header">
                  <h4>
                    <Sparkles size={15} />
                    Helpful Questions to Consider While Describing Symptoms
                  </h4>
                </div>
                <ul className="cc-ai-question-list">
                  {aiQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="cc-booking-ai-disclaimer" style={{ marginTop: 14 }}>
              <AlertTriangle size={16} />
              <span>
                These suggestions are only meant to help you describe your
                complaints to your doctor. They are not a medical diagnosis or
                clinical conclusion.
              </span>
            </div>
          </section>

          {/* SECTIONS 5 & 6: Describe Your Symptoms + Multilingual Voice Input */}
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">5–6</span>
              <div style={{ flex: 1 }}>
                <h3>Describe Your Symptoms</h3>
                <p>
                  Type your symptoms directly or use Multilingual Voice Input
                  (English, Hindi, Odia). Hindi and Odia speech is automatically
                  translated into English inside the text area.
                </p>
              </div>
            </div>

            {bookingForm.symptoms.length > 0 && (
              <div className="cc-booking-selected-box" style={{ marginBottom: 16 }}>
                <div className="cc-booking-selected-head">
                  <span className="cc-label">
                    Selected Symptoms ({bookingForm.symptoms.length})
                  </span>
                  <button
                    type="button"
                    className="cc-btn cc-btn-soft cc-btn-sm"
                    onClick={handleInsertSelectedSymptomsToText}
                  >
                    Insert into Description
                  </button>
                </div>
                <div className="cc-symptom-chips" style={{ marginTop: 8 }}>
                  {bookingForm.symptoms.map((sym) => (
                    <span key={sym} className="cc-selected-chip-pill">
                      <span>{sym}</span>
                      <button
                        type="button"
                        onClick={() => toggleSymptom(sym)}
                        aria-label={`Remove ${sym}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Integrated Multilingual Voice Input Bar */}
            <div
              className={`cc-inline-voice-bar ${
                isRecording ? "recording" : ""
              }`}
            >
              <div className="cc-inline-voice-top">
                <div className="cc-inline-voice-lang">
                  <Languages size={16} />
                  <label className="cc-label" htmlFor="bk-voice-lang">
                    Speaking Language:
                  </label>
                  <select
                    id="bk-voice-lang"
                    className="cc-select cc-inline-lang-select"
                    value={voiceLanguage}
                    onChange={(e) => {
                      setVoiceLanguage(e.target.value);
                      setVoiceError("");
                      setVoiceStatus("");
                    }}
                    disabled={isRecording || isTranslating}
                  >
                    {VOICE_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cc-inline-voice-controls">
                  <button
                    type="button"
                    className="cc-btn cc-btn-primary cc-btn-sm"
                    onClick={startRecording}
                    disabled={isRecording || isTranslating}
                  >
                    <Mic size={14} />
                    Start Recording
                  </button>

                  <button
                    type="button"
                    className="cc-btn cc-btn-danger-soft cc-btn-sm"
                    onClick={stopRecording}
                    disabled={!isRecording}
                  >
                    <Square size={13} />
                    Stop Recording
                  </button>
                </div>
              </div>

              {(isRecording || isTranslating) && (
                <div className="cc-inline-voice-live">
                  <span className="cc-live-pill">
                    <span className="cc-live-dot" />
                    {isTranslating ? "Translating to English..." : "Recording Live"}
                  </span>
                  <div className="cc-waveform-inline" aria-hidden="true">
                    {waveformBars.map((height, idx) => (
                      <span
                        key={idx}
                        className="cc-wave-bar"
                        style={{ height: isRecording ? `${height}%` : "25%" }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {isRecording && interimSpeech && (
                <div className="cc-voice-interim-box">
                  <strong>Hearing:</strong> {interimSpeech}
                </div>
              )}

              {voiceStatus && !voiceError && (
                <p className="cc-inline-voice-status">{voiceStatus}</p>
              )}

              {voiceError && (
                <div className="cc-alert cc-alert-error" role="alert">
                  <AlertCircle size={16} />
                  <span>{voiceError}</span>
                </div>
              )}

              {lastOriginalSpeech && voiceLanguage !== "en-IN" && (
                <p className="cc-muted-note">
                  Original captured speech: &ldquo;{lastOriginalSpeech}&rdquo;
                </p>
              )}
            </div>

            {/* Describe Your Symptoms Textarea with inline mic toggle */}
            <div className="cc-field" style={{ marginTop: 14 }}>
              <div className="cc-describe-head">
                <label className="cc-label" htmlFor="bk-describe-symptoms">
                  Describe Your Symptoms <span className="cc-required">*</span>
                </label>
                <span className="cc-muted-note">
                  {voiceLanguage === "en-IN"
                    ? "Voice input adds English text directly here"
                    : "Hindi & Odia voice input is translated to English and added here"}
                </span>
              </div>

              <div className="cc-textarea-mic-wrap">
                <textarea
                  id="bk-describe-symptoms"
                  className={`cc-textarea cc-describe-textarea ${
                    fieldErrors.symptoms ? "cc-input-error" : ""
                  }`}
                  value={bookingForm.reason}
                  onChange={(e) => {
                    setBookingForm((prev) => ({
                      ...prev,
                      reason: e.target.value
                    }));
                    setFieldErrors((prev) => ({ ...prev, symptoms: "" }));
                    setError("");
                  }}
                  placeholder="Please describe what you are experiencing, when it started, and any other relevant details..."
                />
                <button
                  type="button"
                  className={`cc-textarea-mic-btn ${
                    isRecording ? "recording" : ""
                  }`}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isTranslating}
                  title={
                    isRecording
                      ? "Stop Voice Recording"
                      : "Start Voice Recording"
                  }
                  aria-label={
                    isRecording
                      ? "Stop Voice Recording"
                      : "Start Voice Recording"
                  }
                >
                  {isTranslating ? (
                    <Loader2 size={18} className="cc-spin-icon" />
                  ) : isRecording ? (
                    <MicOff size={18} />
                  ) : (
                    <Mic size={18} />
                  )}
                </button>
              </div>
              {fieldErrors.symptoms && (
                <span className="cc-field-error">{fieldErrors.symptoms}</span>
              )}
            </div>
          </section>
        </div>
      )}

      {/* STEP 4: SECTION 7 — Appointment Details & Review */}
      {step === 4 && (
        <div className="cc-wizard-panel">
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">7</span>
              <div style={{ flex: 1 }}>
                <h3>Appointment Details</h3>
                <p>
                  Select your doctor at{" "}
                  <strong>{bookingForm.hospital}</strong> ({bookingForm.department}
                  ), then choose your preferred appointment date, time slot, and
                  appointment type.
                </p>
              </div>
            </div>

            {/* Select Doctor (submits MongoDB Doctor _id) */}
            <div className="cc-field" style={{ marginBottom: 18 }}>
              <label className="cc-label" htmlFor="bk-doctor-select">
                Select Doctor <span className="cc-required">*</span>
              </label>
              {loadingDoctors ? (
                <p className="cc-muted-note">
                  Loading doctors for {bookingForm.hospital} ({bookingForm.department})...
                </p>
              ) : doctors.length === 0 ? (
                <div className="cc-alert cc-alert-info">
                  <Stethoscope size={17} />
                  <span>
                    No doctors are currently registered in the database for{" "}
                    <strong>{bookingForm.hospital}</strong> (
                    {bookingForm.department}). Please go back and select another
                    hospital or department, or ask an Admin to register a doctor.
                  </span>
                </div>
              ) : (
                <select
                  id="bk-doctor-select"
                  className={`cc-select ${
                    fieldErrors.doctorId ? "cc-input-error" : ""
                  }`}
                  value={bookingForm.doctorId}
                  onChange={(e) => {
                    setBookingForm((prev) => ({
                      ...prev,
                      doctorId: e.target.value,
                      timeSlot: ""
                    }));
                    setFieldErrors((prev) => ({
                      ...prev,
                      doctorId: "",
                      timeSlot: ""
                    }));
                    setError("");
                  }}
                >
                  <option value="">-- Select a Doctor --</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} ({doc.doctorId})
                    </option>
                  ))}
                </select>
              )}
              {fieldErrors.doctorId && (
                <span className="cc-field-error">{fieldErrors.doctorId}</span>
              )}
            </div>

            {/* Date & Appointment Type */}
            <div className="cc-booking-grid-2">
              <div className="cc-field">
                <label className="cc-label" htmlFor="bk-apt-date">
                  Appointment Date <span className="cc-required">*</span>
                </label>
                <input
                  id="bk-apt-date"
                  type="date"
                  className={`cc-input ${
                    fieldErrors.appointmentDate ? "cc-input-error" : ""
                  }`}
                  min={minDate}
                  value={bookingForm.appointmentDate}
                  onChange={(e) => {
                    setBookingForm((prev) => ({
                      ...prev,
                      appointmentDate: e.target.value
                    }));
                    setFieldErrors((prev) => ({ ...prev, appointmentDate: "" }));
                  }}
                />
                {fieldErrors.appointmentDate && (
                  <span className="cc-field-error">
                    {fieldErrors.appointmentDate}
                  </span>
                )}
              </div>

              <div className="cc-field">
                <span className="cc-label">
                  Appointment Type <span className="cc-required">*</span>
                </span>
                <div className="cc-type-toggle">
                  {supportedConsultationModes.map((mode) => (
                    <button
                      type="button"
                      key={mode}
                      className={`cc-type-btn ${
                        bookingForm.appointmentType === mode ? "active" : ""
                      }`}
                      onClick={() => {
                        setBookingForm((prev) => ({
                          ...prev,
                          appointmentType: mode
                        }));
                        setFieldErrors((prev) => ({
                          ...prev,
                          appointmentType: ""
                        }));
                      }}
                    >
                      {mode === "In-person" ? (
                        <Building2 size={16} />
                      ) : (
                        <Video size={16} />
                      )}
                      <span>{mode}</span>
                    </button>
                  ))}
                </div>
                {fieldErrors.appointmentType && (
                  <span className="cc-field-error">
                    {fieldErrors.appointmentType}
                  </span>
                )}
              </div>
            </div>

            {/* Available Time Slot */}
            <div className="cc-field" style={{ marginTop: 18 }}>
              <span className="cc-label">
                Available Time Slot <span className="cc-required">*</span>
              </span>
              {!selectedDoctor ? (
                <p className="cc-muted-note">
                  Select a doctor above to view available time slots.
                </p>
              ) : (
                <div className="cc-slot-grid">
                  {availableTimeSlots.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      className={`cc-slot-btn ${
                        bookingForm.timeSlot === slot ? "selected" : ""
                      }`}
                      onClick={() => {
                        setBookingForm((prev) => ({ ...prev, timeSlot: slot }));
                        setFieldErrors((prev) => ({ ...prev, timeSlot: "" }));
                      }}
                    >
                      <Clock size={14} />
                      <span>{slot}</span>
                    </button>
                  ))}
                </div>
              )}
              {fieldErrors.timeSlot && (
                <span className="cc-field-error">{fieldErrors.timeSlot}</span>
              )}
            </div>

            {/* Additional Notes */}
            <div className="cc-field" style={{ marginTop: 18 }}>
              <label className="cc-label" htmlFor="bk-additional-notes">
                Additional Notes (Optional)
              </label>
              <textarea
                id="bk-additional-notes"
                className="cc-textarea"
                value={bookingForm.additionalNotes}
                onChange={(e) =>
                  setBookingForm((prev) => ({
                    ...prev,
                    additionalNotes: e.target.value
                  }))
                }
                placeholder="Any special requests, allergies, or notes for the doctor (optional)..."
              />
            </div>
          </section>

          {/* Compact Booking Summary */}
          <section className="cc-card cc-card-padded">
            <div className="cc-booking-sec-head">
              <span className="cc-step-num">8</span>
              <div>
                <h3>Review Before Submitting</h3>
                <p>
                  Verify your information. Your permanent Patient ID will be
                  linked and a unique Appointment Token will be generated.
                </p>
              </div>
            </div>

            <div className="cc-review-grid">
              <div className="cc-review-item">
                <span>Patient</span>
                <strong>
                  {patientForm.name} ({patient?.patientId || "Permanent ID"})
                </strong>
              </div>
              <div className="cc-review-item">
                <span>Contact &amp; Age / Gender</span>
                <strong>
                  {patientForm.phone} · {patientForm.age} yrs ·{" "}
                  {patientForm.gender}
                </strong>
              </div>
              <div className="cc-review-item">
                <span>Hospital</span>
                <strong>{bookingForm.hospital}</strong>
              </div>
              <div className="cc-review-item">
                <span>Department</span>
                <strong>{bookingForm.department}</strong>
              </div>
              <div className="cc-review-item">
                <span>Doctor</span>
                <strong>
                  {selectedDoctor
                    ? `${selectedDoctor.name} (${selectedDoctor.doctorId})`
                    : "—"}
                </strong>
              </div>
              <div className="cc-review-item">
                <span>Date, Slot &amp; Type</span>
                <strong>
                  {bookingForm.appointmentDate
                    ? formatShortDate(bookingForm.appointmentDate)
                    : "—"}{" "}
                  · {bookingForm.timeSlot || "—"} ·{" "}
                  {bookingForm.appointmentType}
                </strong>
              </div>
              <div className="cc-review-item full">
                <span>Symptoms &amp; Description</span>
                <strong>
                  {bookingForm.reason.trim() ||
                    bookingForm.symptoms.join(", ") ||
                    "—"}
                </strong>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Wizard Footer Controls */}
      <div className="cc-card cc-wizard-footer">
        <button
          type="button"
          className="cc-btn cc-btn-secondary"
          onClick={handleBack}
          disabled={step === 1 || submitting || savingProfile}
        >
          <ArrowLeft size={16} />
          Previous
        </button>

        <div className="cc-wizard-footer-hint">
          <UserRound size={15} />
          <span>
            Step {step} of {WIZARD_STEPS.length} ·{" "}
            {patientForm.name || patient?.name}
          </span>
        </div>

        {step < 4 ? (
          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={handleNext}
            disabled={savingProfile}
          >
            {savingProfile ? "Saving Details..." : "Save & Continue"}
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={handleConfirmBooking}
            disabled={submitting || doctors.length === 0}
          >
            <CalendarPlus size={16} />
            {submitting ? "Booking Appointment..." : "Confirm & Book Appointment"}
          </button>
        )}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
