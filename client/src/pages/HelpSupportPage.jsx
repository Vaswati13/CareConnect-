import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  FileText,
  FolderHeart,
  LifeBuoy,
  Mic,
  Search,
  Send
} from "lucide-react";
import { supportApi } from "../services/api";
import {
  ErrorBanner,
  PageHeader,
  StatusBadge,
  SuccessBanner
} from "../components/common/StateViews";
import { formatDateTime, getApiErrorMessage } from "../utils/formatters";
import "./HelpSupportPage.css";

const FAQS = [
  {
    question: "How can I book an appointment?",
    answer:
      "Open Book Appointment from the sidebar, search and select a hospital, choose an available department and doctor, select a future date and time slot, add your reason/symptoms, attach reports if needed, and confirm your booking."
  },
  {
    question: "Where can I find my permanent Patient ID?",
    answer:
      "Your CareConnect Patient ID is displayed in the bottom-left sidebar profile card, on the Dashboard hero banner, and inside My Health Profile."
  },
  {
    question: "How does Voice Symptom Input work?",
    answer:
      "Open Voice Symptom Input or Symptom Assessment, choose English, Hindi, or Odia, and click Start Recording. You can edit the recognized text before sending it to AI Symptom Suggestions or Book Appointment."
  },
  {
    question: "Can I cancel or reschedule an upcoming appointment?",
    answer:
      "Yes. Open Upcoming Appointments from the sidebar and click Reschedule or Cancel on any pending or confirmed appointment."
  },
  {
    question: "What file formats are supported for Medical Reports?",
    answer:
      "You can upload PDF, JPG, and PNG documents up to 5 MB on the Medical Reports page, and preview, download, or delete them anytime."
  },
  {
    question: "How do I change my password or account preferences?",
    answer:
      "Open Settings from the sidebar to update notification preferences or change your password securely."
  }
];

function HelpSupportPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState(0);

  const [form, setForm] = useState({
    category: "General",
    subject: "",
    message: ""
  });
  const [tickets, setTickets] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchTickets = useCallback(async () => {
    try {
      const response = await supportApi.getMyTickets();
      setTickets(response.data.tickets || []);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    let active = true;
    supportApi
      .getMyTickets()
      .then((response) => {
        if (active) setTickets(response.data.tickets || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [search]);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setSuccessMsg("");
      setErrorMsg("");
      const response = await supportApi.createTicket(form);
      setSuccessMsg(response.data.message || "Support request submitted.");
      setForm({ category: "General", subject: "", message: "" });
      await fetchTickets();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Unable to submit support request."));
    } finally {
      setSubmitting(false);
    }
  };

  const quickGuides = [
    {
      title: "Book Appointment",
      description: "Search hospitals, departments, and real doctor slots.",
      icon: CalendarPlus,
      path: "/book-appointment"
    },
    {
      title: "Medical Reports",
      description: "Upload, preview, download, and manage documents.",
      icon: FileText,
      path: "/medical-reports"
    },
    {
      title: "Health Records",
      description: "Keep blood group, allergies, and medications current.",
      icon: FolderHeart,
      path: "/health-records"
    },
    {
      title: "Book Appointment + Voice",
      description: "Speak symptoms in English, Hindi, or Odia during booking.",
      icon: Mic,
      path: "/book-appointment"
    }
  ];

  return (
    <div className="cc-page">
      <PageHeader
        title="Help & Support"
        subtitle="Browse frequently asked questions or submit a support request directly to the CareConnect team."
      />

      <div className="cc-help-hero">
        <div className="cc-help-hero-copy">
          <span className="cc-badge cc-badge-primary">
            <LifeBuoy size={13} />
            CareConnect Support Center
          </span>
          <h2>How can we help you today?</h2>
          <p>
            Search common questions or jump straight to the workflow you need.
          </p>
        </div>

        <div className="cc-help-search-wrap">
          <Search size={16} />
          <input
            type="search"
            className="cc-input cc-help-search-input"
            placeholder="Search help topics (e.g., reschedule, voice, reports)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="cc-help-guides">
        {quickGuides.map((guide) => {
          const Icon = guide.icon;
          return (
            <button
              type="button"
              key={guide.title}
              className="cc-card cc-card-gradient-hover cc-help-guide-card"
              onClick={() => navigate(guide.path)}
            >
              <div className="cc-help-guide-icon">
                <Icon size={18} />
              </div>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </button>
          );
        })}
      </div>

      <div className="cc-help-split">
        {/* FAQ Accordion */}
        <div className="cc-card cc-card-padded">
          <div className="cc-section-header">
            <div>
              <h2>Frequently Asked Questions</h2>
              <p>Guidance for every CareConnect patient portal feature.</p>
            </div>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="cc-help-no-match">
              <CircleHelp size={20} />
              <span>No FAQ items match &ldquo;{search.trim()}&rdquo;.</span>
            </div>
          ) : (
            <div className="cc-faq-list">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className={`cc-faq-item ${isOpen ? "open" : ""}`}
                  >
                    <button
                      type="button"
                      className="cc-faq-trigger"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                    </button>
                    {isOpen && <div className="cc-faq-answer">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Contact / Support Request Form */}
        <div className="cc-card cc-card-padded">
          <div className="cc-section-header">
            <div>
              <h2>Contact Support</h2>
              <p>Submit a support request stored directly in MongoDB.</p>
            </div>
          </div>

          <SuccessBanner message={successMsg} />
          <ErrorBanner message={errorMsg} />

          <form
            onSubmit={handleSubmitTicket}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 13,
              marginTop: successMsg || errorMsg ? 12 : 0
            }}
          >
            <div className="cc-field">
              <label className="cc-label" htmlFor="sup-cat">
                Category
              </label>
              <select
                id="sup-cat"
                className="cc-select"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                <option value="General">General</option>
                <option value="Appointments">Appointments</option>
                <option value="Medical Reports">Medical Reports</option>
                <option value="Account & Profile">Account &amp; Profile</option>
                <option value="Technical Issue">Technical Issue</option>
              </select>
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="sup-subj">
                Subject <span className="cc-required">*</span>
              </label>
              <input
                id="sup-subj"
                type="text"
                className="cc-input"
                value={form.subject}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, subject: e.target.value }))
                }
                placeholder="Brief summary of your question or issue"
                required
              />
            </div>

            <div className="cc-field">
              <label className="cc-label" htmlFor="sup-msg">
                Message <span className="cc-required">*</span>
              </label>
              <textarea
                id="sup-msg"
                className="cc-textarea"
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Describe how we can assist you..."
                required
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="submit"
                className="cc-btn cc-btn-primary"
                disabled={submitting}
              >
                <Send size={15} />
                {submitting ? "Submitting..." : "Submit Support Request"}
              </button>
            </div>
          </form>

          {tickets.length > 0 && (
            <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--border)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
                Your Submitted Requests ({tickets.length})
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {tickets.slice(0, 4).map((t) => (
                  <div
                    key={t._id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: "#FAF9FF",
                      border: "1px solid var(--border)"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 4
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>{t.subject}</strong>
                      <StatusBadge status={t.status} />
                    </div>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {t.ticketId} · {t.category} · {formatDateTime(t.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HelpSupportPage;
