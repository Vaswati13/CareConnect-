
import { useState } from "react";
import "./HelpSupport.css";

function HelpSupport() {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      question: "How can I book an appointment?",
      answer: "Open Book Appointment, select a hospital, department, doctor, date and available time slot, then submit your booking."
    },
    {
      question: "Where can I find my Patient ID?",
      answer: "Open My Health Profile. Your permanent Patient ID is displayed under Personal Information."
    },
    {
      question: "How can I get my queue token?",
      answer: "Open Queue Status and check in for an eligible appointment. Your generated token will appear under Queue Token."
    },
    {
      question: "Where can I upload medical reports?",
      answer: "Open Medical Reports and use the upload option to add your PDF, JPG or PNG report."
    },
    {
      question: "Can I update my personal information?",
      answer: "Yes. Open My Health Profile, select Edit Profile, update your details and click Save Changes."
    },
    {
      question: "How can I view my health records?",
      answer: "Open Health Records from the sidebar to view and update your saved health information."
    }
  ];

  return (
    <div className="help-support-page">
      <div className="help-support-header">
        <h2>Help & Support</h2>
        <p>Find answers to common questions about CareConnect.</p>
      </div>

      <div className="help-welcome-card">
        <h3>How can we help you?</h3>
        <p>
          Explore the frequently asked questions below to learn
          how to use your patient portal.
        </p>
      </div>

      <div className="faq-section">
        <h3>Frequently Asked Questions</h3>

        {faqs.map((faq, index) => (
          <div className="faq-card" key={index}>
            <button
              className="faq-question"
              onClick={() =>
                setOpenFaq(openFaq === index ? null : index)
              }
            >
              <span>{faq.question}</span>
              <span>{openFaq === index ? "−" : "+"}</span>
            </button>

            {openFaq === index && (
              <div className="faq-answer">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="help-info-card">
        <h3>Need More Help?</h3>
        <p>
          Please contact your hospital's support desk for
          appointment or medical-service related assistance.
        </p>
      </div>
    </div>
  );
}

export default HelpSupport;
