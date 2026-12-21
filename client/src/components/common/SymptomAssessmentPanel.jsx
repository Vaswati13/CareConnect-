import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Edit3,
  HelpCircle,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Stethoscope,
  X
} from "lucide-react";
import { aiApi } from "../../services/api";
import {
  ErrorBanner,
  StatusBadge,
  SuccessBanner
} from "./StateViews";
import VoiceInput from "./VoiceInput";
import { formatDateTime, getApiErrorMessage } from "../../utils/formatters";
import "./SymptomAssessmentPanel.css";

const DEPARTMENTS = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Gynecology & Obstetrics",
  "ENT",
  "Ophthalmology",
  "Psychiatry",
  "Gastroenterology",
  "Urology",
  "Nephrology",
  "Pulmonology",
  "Oncology",
  "Endocrinology",
  "Dental",
  "Physiotherapy",
  "General Surgery",
  "Neurosurgery",
  "Cardiothoracic Surgery",
  "Plastic Surgery",
  "Rheumatology",
  "Infectious Diseases",
  "Emergency Medicine",
  "Radiology",
  "Pathology",
  "Dermatologic Surgery"
];

function SymptomAssessmentPanel({ showHistory = true, compact = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefilled = location.state || null;

  const [department, setDepartment] = useState("General Medicine");
  const [description, setDescription] = useState(() => prefilled?.description || "");
  const [voiceLanguage, setVoiceLanguage] = useState(
    () => prefilled?.voiceLanguage || "en-IN"
  );
  const [customSymptom, setCustomSymptom] = useState("");

  const [aiSuggestedSymptoms, setAiSuggestedSymptoms] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [followUpItems, setFollowUpItems] = useState([]);
  const [isEditingSummary, setIsEditingSummary] = useState(true);

  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submittedAssessment, setSubmittedAssessment] = useState(null);

  const [pastAssessments, setPastAssessments] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(showHistory);

  const fetchAssessments = useCallback(async () => {
    if (!showHistory) return;
    try {
      const response = await aiApi.getMyAssessments();
      setPastAssessments(response.data.assessments || []);
    } catch {
      // Non-blocking if history fetch fails
    } finally {
      setLoadingHistory(false);
    }
  }, [showHistory]);

  useEffect(() => {
    if (!showHistory) return;
    let active = true;
    aiApi
      .getMyAssessments()
      .then((response) => {
        if (active) setPastAssessments(response.data.assessments || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [showHistory]);

  const handleGetAiSuggestions = async () => {
    if (!description.trim() && selectedSymptoms.length === 0) {
      setError("Please describe how you feel (by typing or voice) before requesting AI suggestions.");
      return;
    }

    try {
      setLoadingSuggestions(true);
      setError("");
      setSuccessMessage("");

      const response = await aiApi.suggestSymptoms({
        description: description.trim(),
        department,
        selectedSymptoms
      });

      const { relatedSymptoms, followUpQuestions, suggestedDepartment } =
        response.data;

      setAiSuggestedSymptoms(relatedSymptoms || []);
      if (suggestedDepartment) {
        setDepartment(suggestedDepartment);
      }

      if (Array.isArray(followUpQuestions) && followUpQuestions.length > 0) {
        setFollowUpItems((prev) => {
          const existingMap = new Map(prev.map((item) => [item.question, item.answer]));
          return followUpQuestions.map((q) => ({
            question: q,
            answer: existingMap.get(q) || ""
          }));
        });
      }
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Unable to load AI symptom suggestions right now.")
      );
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleRefreshFollowUpQuestions = async () => {
    if (selectedSymptoms.length === 0) {
      setError("Select 1 to 6 symptoms first to generate tailored follow-up questions.");
      return;
    }

    try {
      setLoadingQuestions(true);
      setError("");
      const response = await aiApi.generateQuestions({
        department,
        symptoms: selectedSymptoms.slice(0, 6)
      });

      const questions = response.data.questions || [];
      setFollowUpItems((prev) => {
        const existingMap = new Map(prev.map((item) => [item.question, item.answer]));
        return questions.map((q) => ({
          question: q,
          answer: existingMap.get(q) || ""
        }));
      });
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Unable to generate follow-up questions.")
      );
    } finally {
      setLoadingQuestions(false);
    }
  };

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom]
    );
  };

  const handleAddCustomSymptom = () => {
    const clean = customSymptom.trim();
    if (!clean) return;
    if (!selectedSymptoms.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSelectedSymptoms((prev) => [...prev, clean]);
    }
    setCustomSymptom("");
  };

  const handleAnswerChange = (index, value) => {
    setFollowUpItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, answer: value } : item))
    );
  };

  const structuredSummary = useMemo(() => {
    const parts = [];
    if (description.trim()) {
      parts.push(`Patient Description: ${description.trim()}`);
    }
    if (selectedSymptoms.length > 0) {
      parts.push(`Selected Symptoms: ${selectedSymptoms.join(", ")}`);
    }
    const answered = followUpItems.filter((item) => item.answer.trim().length > 0);
    if (answered.length > 0) {
      parts.push(
        `Follow-up Notes: ${answered
          .map((item) => `${item.question} -> ${item.answer.trim()}`)
          .join(" | ")}`
      );
    }
    return parts.join("\n");
  }, [description, selectedSymptoms, followUpItems]);

  const handleSubmitForReview = async () => {
    if (!description.trim() && selectedSymptoms.length === 0) {
      setError("Please describe your symptoms or select at least one symptom before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      const response = await aiApi.submitSymptomAssessment({
        department,
        description: description.trim() || selectedSymptoms.join(", "),
        voiceLanguage,
        selectedSymptoms,
        aiSuggestedSymptoms,
        followUpAnswers: followUpItems,
        summary: structuredSummary
      });

      const saved = response.data.assessment;
      setSubmittedAssessment(saved);
      setIsEditingSummary(false);
      setSuccessMessage(
        `Symptom assessment ${saved.assessmentId} submitted for doctor review and saved to your health timeline.`
      );
      await fetchAssessments();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to submit symptom assessment."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleProceedToBooking = () => {
    const answered = followUpItems.filter((item) => item.answer.trim().length > 0);
    const notesText = answered.length
      ? `Symptom Assessment Follow-up:\n${answered
          .map((item) => `- ${item.question}: ${item.answer.trim()}`)
          .join("\n")}`
      : "";

    navigate("/book-appointment", {
      state: {
        department,
        symptoms: selectedSymptoms,
        reason: description.trim() || selectedSymptoms.join(", "),
        additionalNotes: notesText
      }
    });
  };

  return (
    <div className={`cc-assess-wrap ${compact ? "compact" : ""}`}>
      {/* Header Banner */}
      <div className="cc-card cc-card-padded cc-assess-hero">
        <div className="cc-assess-hero-left">
          <div className="cc-assess-hero-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <h2>AI-Assisted Symptom Suggestions</h2>
            <p>
              Describe how you feel and get suggestions to help organize your
              symptoms.
            </p>
          </div>
        </div>

        <div className="cc-assess-dept-picker">
          <label className="cc-label" htmlFor="assess-dept">
            Care Department
          </label>
          <select
            id="assess-dept"
            className="cc-select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mandatory Medical Disclaimer */}
      <div className="cc-assess-disclaimer" role="note">
        <AlertTriangle size={17} />
        <span>
          AI-generated suggestions are informational and are not a medical
          diagnosis. Please consult a qualified healthcare professional.
        </span>
      </div>

      <SuccessBanner message={successMessage} />
      <ErrorBanner message={error} />

      {/* Step 1 & 2: Describe Symptoms + Voice Input */}
      <div className="cc-assess-grid-2">
        <section className="cc-card cc-card-padded cc-assess-card">
          <div className="cc-assess-card-head">
            <span className="cc-step-badge">1</span>
            <div>
              <h3>Describe Your Symptoms</h3>
              <p>Type how you feel or apply speech from the voice studio.</p>
            </div>
          </div>

          <textarea
            className="cc-textarea cc-assess-desc-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Example: I have had a mild fever, body ache, and headache since yesterday evening..."
          />

          <div className="cc-assess-action-bar">
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={handleGetAiSuggestions}
              disabled={loadingSuggestions}
            >
              {loadingSuggestions ? (
                <>
                  <Loader2 size={16} className="cc-spin-icon" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Get AI Symptom Suggestions
                </>
              )}
            </button>
          </div>
        </section>

        <section className="cc-assess-voice-col">
          <VoiceInput
            language={voiceLanguage}
            onLanguageChange={setVoiceLanguage}
            title="Voice Input (English, Hindi & Odia)"
            subtitle="Speak your symptoms live. Edit the recognized text before applying."
            applyLabel="Use in Symptom Description"
            onApplyText={(spoken) =>
              setDescription((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken))
            }
          />
        </section>
      </div>

      {/* Step 3: AI-Suggested Related Symptoms + Selected Symptoms */}
      <div className="cc-assess-grid-2">
        <section className="cc-card cc-card-padded cc-assess-card">
          <div className="cc-assess-card-head">
            <span className="cc-step-badge">2</span>
            <div>
              <h3>AI-Suggested Symptoms</h3>
              <p>Click to select or remove related symptoms organized by AI.</p>
            </div>
          </div>

          {aiSuggestedSymptoms.length === 0 ? (
            <div className="cc-assess-placeholder">
              <Sparkles size={18} />
              <span>
                Describe your symptoms above and click{" "}
                <strong>Get AI Symptom Suggestions</strong> to see related
                symptom chips.
              </span>
            </div>
          ) : (
            <div className="cc-symptom-chip-pool">
              {aiSuggestedSymptoms.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom);
                return (
                  <button
                    type="button"
                    key={symptom}
                    className={`cc-ai-chip ${isSelected ? "selected" : ""}`}
                    onClick={() => toggleSymptom(symptom)}
                  >
                    {isSelected ? <CheckCircle2 size={14} /> : <Plus size={14} />}
                    <span>{symptom}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="cc-custom-symptom-row">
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
              placeholder="Add a custom symptom (e.g., Sore throat)..."
            />
            <button
              type="button"
              className="cc-btn cc-btn-soft"
              onClick={handleAddCustomSymptom}
            >
              <Plus size={15} />
              Add
            </button>
          </div>
        </section>

        <section className="cc-card cc-card-padded cc-assess-card">
          <div className="cc-assess-card-head">
            <span className="cc-step-badge">3</span>
            <div style={{ flex: 1 }}>
              <h3>Selected Symptoms ({selectedSymptoms.length})</h3>
              <p>Symptoms included in your summary for doctor review.</p>
            </div>
            {selectedSymptoms.length > 0 && (
              <button
                type="button"
                className="cc-btn cc-btn-soft cc-btn-sm"
                onClick={handleRefreshFollowUpQuestions}
                disabled={loadingQuestions}
              >
                {loadingQuestions ? (
                  <Loader2 size={14} className="cc-spin-icon" />
                ) : (
                  <HelpCircle size={14} />
                )}
                Refresh Questions
              </button>
            )}
          </div>

          {selectedSymptoms.length === 0 ? (
            <div className="cc-assess-placeholder">
              <Stethoscope size={18} />
              <span>
                No symptoms selected yet. Select AI suggestions or add custom
                symptoms on the left.
              </span>
            </div>
          ) : (
            <div className="cc-selected-pool">
              {selectedSymptoms.map((symptom) => (
                <span key={symptom} className="cc-selected-tag">
                  <span>{symptom}</span>
                  <button
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    aria-label={`Remove ${symptom}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Step 4: Follow-up Questions */}
      <section className="cc-card cc-card-padded cc-assess-card">
        <div className="cc-assess-card-head">
          <span className="cc-step-badge">4</span>
          <div>
            <h3>Follow-up Questions</h3>
            <p>
              Optional clarifying questions from CareConnect AI to help your
              doctor prepare.
            </p>
          </div>
        </div>

        {followUpItems.length === 0 ? (
          <div className="cc-assess-placeholder">
            <HelpCircle size={18} />
            <span>
              Follow-up questions will appear after analyzing your symptom
              description or refreshing questions for your selected symptoms.
            </span>
          </div>
        ) : (
          <div className="cc-followup-grid">
            {followUpItems.map((item, idx) => (
              <div className="cc-followup-item" key={item.question}>
                <label className="cc-label" htmlFor={`fq-${idx}`}>
                  {idx + 1}. {item.question}
                </label>
                <input
                  id={`fq-${idx}`}
                  type="text"
                  className="cc-input"
                  value={item.answer}
                  onChange={(e) => handleAnswerChange(idx, e.target.value)}
                  placeholder="Your answer (optional)..."
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Step 5: Structured Symptom Summary & Submit for Doctor Review */}
      <section className="cc-card cc-card-padded cc-assess-summary-card">
        <div className="cc-assess-card-head">
          <span className="cc-step-badge">5</span>
          <div style={{ flex: 1 }}>
            <h3>Symptom Summary</h3>
            <p>Review your organized symptom details before submitting.</p>
          </div>
          <button
            type="button"
            className="cc-btn cc-btn-secondary cc-btn-sm"
            onClick={() => setIsEditingSummary((prev) => !prev)}
          >
            <Edit3 size={14} />
            {isEditingSummary ? "Preview Summary" : "Edit Information"}
          </button>
        </div>

        <div className="cc-summary-grid">
          <div className="cc-summary-block">
            <span>Suggested / Selected Department</span>
            <strong>{department}</strong>
          </div>
          <div className="cc-summary-block">
            <span>Selected Symptoms</span>
            <strong>
              {selectedSymptoms.length > 0
                ? selectedSymptoms.join(", ")
                : "None selected"}
            </strong>
          </div>
          <div className="cc-summary-block full">
            <span>Symptom Description</span>
            {isEditingSummary ? (
              <textarea
                className="cc-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Edit your symptom description..."
              />
            ) : (
              <p>{description.trim() || "No written description provided."}</p>
            )}
          </div>
          {followUpItems.some((item) => item.answer.trim()) && (
            <div className="cc-summary-block full">
              <span>Answered Follow-up Questions</span>
              <ul className="cc-summary-qa">
                {followUpItems
                  .filter((item) => item.answer.trim())
                  .map((item) => (
                    <li key={item.question}>
                      <strong>{item.question}</strong>: {item.answer}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>

        <div className="cc-summary-actions">
          <button
            type="button"
            className="cc-btn cc-btn-secondary"
            onClick={handleProceedToBooking}
            disabled={!description.trim() && selectedSymptoms.length === 0}
          >
            <CalendarPlus size={16} />
            Book Appointment with Symptoms
          </button>

          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={handleSubmitForReview}
            disabled={submitting || (!description.trim() && selectedSymptoms.length === 0)}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="cc-spin-icon" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={16} />
                Submit for Doctor Review
              </>
            )}
          </button>
        </div>

        {submittedAssessment && (
          <div className="cc-submitted-badge-row">
            <span className="cc-badge cc-badge-confirmed">
              <CheckCircle2 size={13} />
              Saved in MongoDB · {submittedAssessment.assessmentId}
            </span>
          </div>
        )}
      </section>

      {/* Submitted Symptom Assessments History */}
      {showHistory && (
        <section className="cc-card cc-card-padded">
          <div className="cc-section-header">
            <div>
              <h2>Submitted Symptom Assessments</h2>
              <p>Your organized symptom logs stored in MongoDB for doctor review.</p>
            </div>
          </div>

          {loadingHistory ? (
            <p className="cc-assess-muted">Loading submitted assessments...</p>
          ) : pastAssessments.length === 0 ? (
            <div className="cc-assess-placeholder">
              <ClipboardList size={18} />
              <span>
                No symptom assessments submitted yet. Submit one above to share
                organized symptom context with your doctor.
              </span>
            </div>
          ) : (
            <div className="cc-assessment-history-list">
              {pastAssessments.map((item) => (
                <div className="cc-assessment-history-card" key={item._id}>
                  <div className="cc-assessment-history-head">
                    <div>
                      <strong>{item.assessmentId}</strong>
                      <span>
                        {item.department} · {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <p>{item.description}</p>
                  {item.selectedSymptoms?.length > 0 && (
                    <div className="cc-selected-pool">
                      {item.selectedSymptoms.map((sym) => (
                        <span key={sym} className="cc-badge cc-badge-primary">
                          {sym}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default SymptomAssessmentPanel;
