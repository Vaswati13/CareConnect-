import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarPlus, Sparkles } from "lucide-react";
import { PageHeader } from "../components/common/StateViews";
import VoiceInput from "../components/common/VoiceInput";

function VoiceSymptomInputPage() {
  const navigate = useNavigate();
  const [spokenText, setSpokenText] = useState("");
  const [language, setLanguage] = useState("en-IN");

  return (
    <div className="cc-page">
      <PageHeader
        title="Voice Symptom Input"
        subtitle="Record your symptoms naturally in English, Hindi, or Odia with live waveform feedback and AI English translation."
      />

      <VoiceInput
        value={spokenText}
        onChangeText={setSpokenText}
        language={language}
        onLanguageChange={setLanguage}
        title="CareConnect Speech-to-Text Studio"
        subtitle="Click Start Recording, speak clearly, review/edit your recognized text, then send it to Symptom Assessment or Book Appointment."
        applyLabel="Keep & Prepare"
        onApplyText={(clean) => setSpokenText(clean)}
      />

      <div
        className="cc-card cc-card-padded"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          flexWrap: "wrap"
        }}
      >
        <div>
          <h3 style={{ fontSize: 15.5, fontWeight: 600 }}>
            Continue with Your Voice Transcript
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
            Send your edited voice text directly to AI Symptom Suggestions or attach it to an appointment booking.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="cc-btn cc-btn-soft"
            disabled={!spokenText.trim()}
            onClick={() =>
              navigate("/ai-symptom-suggestions", {
                state: { description: spokenText.trim(), voiceLanguage: language }
              })
            }
          >
            <Sparkles size={15} />
            Send to AI Symptom Suggestions
          </button>

          <button
            type="button"
            className="cc-btn cc-btn-primary"
            disabled={!spokenText.trim()}
            onClick={() =>
              navigate("/book-appointment", {
                state: { reason: spokenText.trim() }
              })
            }
          >
            <CalendarPlus size={15} />
            Use in Book Appointment
          </button>
        </div>
      </div>
    </div>
  );
}

export default VoiceSymptomInputPage;
