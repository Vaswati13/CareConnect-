
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Mic, MicOff, X } from "lucide-react";
import "./BookAppointment.css";

const DEPARTMENT_SYMPTOMS = {
  "General Medicine": [
    "Fever", "Headache", "Cough", "Cold",
    "Body Pain", "Fatigue", "Stomach Pain",
    "Nausea", "Dizziness", "Weakness"
  ],

  Dermatology: [
    "Acne", "Pimples", "Hair Fall", "Itching",
    "Skin Rash", "Dandruff", "Dry Skin",
    "Pigmentation", "Redness", "Skin Irritation"
  ],

  Urology: [
    "Frequent Urination", "Burning Urination",
    "Difficulty Urinating", "Lower Abdominal Pain",
    "Lower Back Pain", "Blood in Urine",
    "Urine Leakage", "Urinary Urgency"
  ]
};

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

function getTomorrowLocalIso() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const initialFormData = {
  hospital: "",
  department: "",
  doctorId: "",
  appointmentDate: "",
  timeSlot: "",
  appointmentType: "In-person",
  gender: "",
  symptoms: [],
  reason: "",
  previousMedicalHistory: "",
  additionalNotes: ""
};

function BookAppointment({ patient }) {
  const [formData, setFormData] = useState(initialFormData);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loading, setLoading] = useState(false);

  const [language, setLanguage] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [speechStatus, setSpeechStatus] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const recognitionRef = useRef(null);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/hospitals");
        setHospitals(response.data.hospitals || []);
      } catch {
        setHospitals([]);
      }
    };

    fetchHospitals();
  }, []);

  const selectedHospitalObj = hospitals.find(
    (h) => h.name === formData.hospital
  );

  const departments = selectedHospitalObj?.departments?.length
    ? selectedHospitalObj.departments
    : ["General Medicine", "Dermatology", "Urology"];

  // Fetch doctors according to hospital and department
  useEffect(() => {
    const fetchDoctors = async () => {
      if (!formData.hospital || !formData.department) {
        setDoctors([]);
        return;
      }

      try {
        setLoadingDoctors(true);

        const response = await axios.get(
          "http://localhost:5000/api/doctors",
          {
            params: {
              hospital: formData.hospital,
              department: formData.department
            }
          }
        );

        setDoctors(response.data.doctors || []);
      } catch (err) {
        setError("Unable to load doctors.");
        setDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [formData.hospital, formData.department]);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Select or remove symptoms
  const toggleSymptom = (symptom) => {
    setFormData((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((item) => item !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  // Microphone and multilingual voice input
  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechStatus(
        "Voice recognition is not supported. Please use Chrome or Edge."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      setSpeechStatus("Listening... Speak now.");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event) => {
      setListening(false);
      setSpeechStatus(
        event.error === "not-allowed"
          ? "Please allow microphone permission."
          : "Unable to recognize speech. Try again."
      );
    };

    recognition.onresult = async (event) => {
      const spokenText =
        event.results[0][0].transcript.trim();

      if (!spokenText) return;

      try {
        let englishText = spokenText;

        if (language !== "en-IN") {
          setSpeechStatus("Translating into English...");

          const token = localStorage.getItem("token");
          

          const response = await axios.post(
            "http://localhost:5000/api/ai/translate-symptoms",
            {
              text: spokenText,
              sourceLanguage: language
            },
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          englishText = response.data.translatedText;
        }

        setFormData((prev) => ({
          ...prev,
          reason: prev.reason
            ? prev.reason + " " + englishText
            : englishText
        }));

        setSpeechStatus(
          language === "en-IN"
            ? "Speech added successfully."
            : "Translated into English successfully."
        );

      } catch (err) {
        setSpeechStatus(
          "Translation failed. Please try again or type manually."
        );
      }
    };

    try {
      recognition.start();
    } catch (err) {
      setListening(false);
      setSpeechStatus("Microphone is already active.");
    }
  };

  // Book appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.gender) {
      setError("Please select your gender.");
      return;
    }

    if (
      formData.symptoms.length === 0 &&
      !formData.reason.trim()
    ) {
      setError("Please select symptoms or describe your problem.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/appointments/book",
        {
          ...formData,
          reason: formData.reason.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSuccess(
        "Appointment booked successfully! Appointment ID: " +
        response.data.appointment.appointmentId
      );

      setFormData(initialFormData);
      setDoctors([]);
      setSpeechStatus("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to book appointment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-appointment">

      <h2>Book an Appointment</h2>
      <p>Schedule your healthcare consultation.</p>

      {error && (
        <div className="booking-error">{error}</div>
      )}

      {success && (
        <div className="booking-success">{success}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="booking-grid">

          <div className="booking-field">
            <label>Patient ID</label>
            <input
              value={patient?.patientId || ""}
              readOnly
            />
          </div>

          <div className="booking-field">
            <label>Patient Name</label>
            <input
              value={patient?.name || ""}
              readOnly
            />
          </div>

          {/* Gender */}
          <div className="booking-field">
            <label>Gender *</label>

            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select Gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">
                Prefer not to say
              </option>
            </select>
          </div>

          {/* Hospital */}
          <div className="booking-field">
            <label>Hospital *</label>

            <select
              name="hospital"
              value={formData.hospital}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  hospital: e.target.value,
                  department: "",
                  doctorId: "",
                  timeSlot: "",
                  symptoms: []
                }));
              }}
              required
            >
              <option value="">Select Hospital</option>

              {hospitals.map((hospital) => (
                <option key={hospital._id || hospital.hospitalId || hospital.name} value={hospital.name}>
                  {hospital.name}
                </option>
              ))}
            </select>
          </div>

          {/* Department */}
          <div className="booking-field">
            <label>Department *</label>

            <select
              name="department"
              value={formData.department}
              onChange={(e) => {
                const department = e.target.value;

                setFormData((prev) => ({
                  ...prev,
                  department,
                  doctorId: "",
                  timeSlot: "",
                  symptoms: []
                }));

                setShowPopup(Boolean(department));
              }}
              required
            >
              <option value="">Select Department</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          {/* Doctor */}
          <div className="booking-field">
            <label>Doctor *</label>

            <select
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              required
              disabled={
                !formData.hospital ||
                !formData.department ||
                loadingDoctors
              }
            >
              <option value="">
                {loadingDoctors
                  ? "Loading doctors..."
                  : "Select Doctor"}
              </option>

              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Appointment date */}
          <div className="booking-field">
            <label>Appointment Date *</label>

            <input
              type="date"
              name="appointmentDate"
              value={formData.appointmentDate}
              min={getTomorrowLocalIso()}
              onChange={handleChange}
              required
            />
          </div>

          {/* Time slot */}
          <div className="booking-field">
            <label>Time Slot *</label>

            <select
              name="timeSlot"
              value={formData.timeSlot}
              onChange={handleChange}
              required
              disabled={!formData.doctorId}
            >
              <option value="">Select Time Slot</option>

              {(() => {
                const selectedDoc = doctors.find((doc) => doc._id === formData.doctorId);
                const slots = selectedDoc?.timeSlots?.length
                  ? selectedDoc.timeSlots
                  : selectedDoc
                  ? DEFAULT_TIME_SLOTS
                  : [];
                return slots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ));
              })()}
            </select>
          </div>

          {/* Appointment type */}
          <div className="booking-field">
            <label>Appointment Type *</label>

            <select
              name="appointmentType"
              value={formData.appointmentType}
              onChange={handleChange}
              required
            >
              <option value="In-person">In-person</option>
              <option value="Online">Online</option>
            </select>
          </div>

          {/* Symptoms */}
          <div className="booking-field full-width">
            <label>Symptoms / Reason for Visit *</label>

            <div className="selected-symptoms">
              {formData.symptoms.map((symptom) => (
                <span key={symptom} className="symptom-chip">
                  {symptom}
                </span>
              ))}
            </div>

            {formData.department && (
              <button
                type="button"
                className="edit-symptoms-btn"
                onClick={() => setShowPopup(true)}
              >
                + Choose {formData.department} Symptoms
              </button>
            )}

            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Describe your symptoms here..."
            />

            {/* Voice controls */}
            <div className="voice-controls">

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en-IN">English</option>
                <option value="hi-IN">Hindi</option>
                <option value="or-IN">Odia</option>
              </select>

              <button
                type="button"
                className={`mic-button ${listening ? "listening" : ""}`}
                onClick={() => {
                  if (listening) {
                    recognitionRef.current?.stop();
                  } else {
                    startVoiceInput();
                  }
                }}
              >
                {listening ? <MicOff /> : <Mic />}
                {listening ? "Stop" : "Speak"}
              </button>

            </div>

            {speechStatus && (
              <small className="speech-status">
                {speechStatus}
              </small>
            )}

            <small className="voice-note">
              Speak in English, Hindi or Odia.
              Hindi and Odia speech is translated into English.
            </small>
          </div>

          {/* Medical history */}
          <div className="booking-field full-width">
            <label>Previous Medical History</label>

            <textarea
              name="previousMedicalHistory"
              value={formData.previousMedicalHistory}
              onChange={handleChange}
              placeholder="Previous medical history (optional)"
            />
          </div>

          {/* Additional notes */}
          <div className="booking-field full-width">
            <label>Additional Notes</label>

            <textarea
              name="additionalNotes"
              value={formData.additionalNotes}
              onChange={handleChange}
              placeholder="Additional information (optional)"
            />
          </div>

          <div className="booking-field full-width">
            <button
              type="submit"
              className="book-submit-btn"
              disabled={loading}
            >
              {loading ? "Booking..." : "Book Appointment"}
            </button>
          </div>

        </div>
      </form>

      {/* Department symptom popup */}
      {showPopup && formData.department && (
        <div className="symptom-modal-backdrop">
          <div className="symptom-modal">

            <div className="symptom-modal-header">
              <div>
                <h3>Select Your Symptoms</h3>
                <p>
                  {formData.department} – Choose all that apply.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPopup(false)}
              >
                <X />
              </button>
            </div>

            <div className="symptom-options">
              {(DEPARTMENT_SYMPTOMS[formData.department] || []).map(
                (symptom) => (
                  <button
                    type="button"
                    key={symptom}
                    className={
                      formData.symptoms.includes(symptom)
                        ? "symptom-option selected"
                        : "symptom-option"
                    }
                    onClick={() => toggleSymptom(symptom)}
                  >
                    {symptom}
                  </button>
                )
              )}
            </div>

            <p>
              {formData.symptoms.length} symptoms selected
            </p>

            <div className="symptom-modal-actions">
              <button
                type="button"
                onClick={() => setShowPopup(false)}
              >
                Skip
              </button>

              <button
                type="button"
                onClick={() => setShowPopup(false)}
              >
                Add Selected Symptoms
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default BookAppointment;
