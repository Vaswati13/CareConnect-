import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Languages,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Trash2,
  Volume2
} from "lucide-react";
import { aiApi } from "../../services/api";
import { getApiErrorMessage } from "../../utils/formatters";
import "./VoiceInput.css";

const LANGUAGES = [
  { code: "en-IN", label: "English (India)" },
  { code: "hi-IN", label: "Hindi (हिन्दी)" },
  { code: "or-IN", label: "Odia (ଓଡ଼ିଆ)" }
];

const BAR_COUNT = 20;

function VoiceInput({
  value,
  onApplyText,
  onChangeText,
  language: controlledLanguage,
  onLanguageChange,
  title = "Voice Symptom Input",
  subtitle = "Speak naturally in English, Hindi, or Odia. Review and edit your recognized text before applying.",
  applyLabel = "Apply to Description",
  compact = false
}) {
  const [internalLanguage, setInternalLanguage] = useState("en-IN");
  const language = controlledLanguage ?? internalLanguage;

  const [transcript, setTranscript] = useState(value || "");
  const [rawTranscript, setRawTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [appliedFlash, setAppliedFlash] = useState(false);
  const [waveformBars, setWaveformBars] = useState(() =>
    Array.from({ length: BAR_COUNT }, () => 18)
  );

  const recognitionRef = useRef(null);
  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastTranscriptRef = useRef("");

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
    setWaveformBars(Array.from({ length: BAR_COUNT }, () => 18));
  }, []);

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
        const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
          const val = dataArray[i % dataArray.length] || 0;
          return Math.max(16, Math.min(100, Math.round((val / 255) * 100)));
        });
        setWaveformBars(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Fall back to CSS pulse animation while SpeechRecognition runs
    }
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop on unmount
      }
      stopAudioMeter();
    };
  }, [stopAudioMeter]);

  const handleLanguageSelect = (nextLang) => {
    if (onLanguageChange) {
      onLanguageChange(nextLang);
    } else {
      setInternalLanguage(nextLang);
    }
    setError("");
  };

  const processRecognizedSpeech = async (spokenText, langCode) => {
    if (!spokenText) return;
    setRawTranscript(spokenText);

    if (langCode === "en-IN") {
      const nextText = transcript ? `${transcript.trim()} ${spokenText}` : spokenText;
      setTranscript(nextText);
      if (onChangeText) onChangeText(nextText);
      setStatusMessage("Speech recognized. You can edit the text below.");
      return;
    }

    try {
      setIsTranslating(true);
      setStatusMessage(
        `Translating ${langCode === "hi-IN" ? "Hindi" : "Odia"} speech to English...`
      );
      const response = await aiApi.translateSymptoms({
        text: spokenText,
        sourceLanguage: langCode
      });
      const translated = response.data.translatedText || spokenText;
      const nextText = transcript ? `${transcript.trim()} ${translated}` : translated;
      setTranscript(nextText);
      if (onChangeText) onChangeText(nextText);
      setStatusMessage("Translated into English successfully. Edit before applying if needed.");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Translation failed. Your original speech is shown below—please edit or retry."
        )
      );
      const fallbackText = transcript ? `${transcript.trim()} ${spokenText}` : spokenText;
      setTranscript(fallbackText);
      if (onChangeText) onChangeText(fallbackText);
      setStatusMessage("");
    } finally {
      setIsTranslating(false);
    }
  };

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Voice recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    setError("");
    setPermissionDenied(false);
    setStatusMessage("Starting microphone...");

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    lastTranscriptRef.current = "";
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsRecording(true);
      setStatusMessage("Listening live... Speak clearly into your microphone.");
      startAudioMeter();
    };

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += `${piece} `;
        } else {
          interimChunk += piece;
        }
      }

      if (interimChunk.trim()) {
        setRawTranscript(interimChunk.trim());
      }

      if (finalChunk.trim()) {
        lastTranscriptRef.current = `${lastTranscriptRef.current} ${finalChunk.trim()}`.trim();
        setRawTranscript(lastTranscriptRef.current);
      }
    };

    recognition.onerror = (event) => {
      setIsRecording(false);
      stopAudioMeter();

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setPermissionDenied(true);
        setError(
          "Microphone permission was denied. Allow microphone access in your browser settings and click Retry."
        );
      } else if (event.error === "no-speech") {
        setError("No speech was detected. Please speak closer to your microphone and retry.");
      } else if (event.error === "audio-capture") {
        setError("No working microphone was found on this device.");
      } else if (event.error !== "aborted") {
        setError("Unable to recognize speech clearly. Please try again.");
      }
      setStatusMessage("");
    };

    recognition.onend = () => {
      setIsRecording(false);
      stopAudioMeter();
      const captured = lastTranscriptRef.current.trim();
      lastTranscriptRef.current = "";
      if (captured) {
        processRecognizedSpeech(captured, language);
      } else {
        setStatusMessage((prev) =>
          prev.startsWith("Listening") ? "Recording stopped." : prev
        );
      }
    };

    try {
      recognition.start();
    } catch {
      setIsRecording(false);
      stopAudioMeter();
      setError("Microphone session could not start. Please click Retry.");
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

  const handleClear = () => {
    if (isRecording) stopRecording();
    setTranscript("");
    setRawTranscript("");
    setStatusMessage("");
    setError("");
    if (onChangeText) onChangeText("");
  };

  const handleRetry = () => {
    setError("");
    setStatusMessage("");
    if (isRecording) {
      stopRecording();
    }
    startRecording();
  };

  const handleApply = () => {
    const clean = transcript.trim();
    if (!clean || !onApplyText) return;
    onApplyText(clean, language);
    setAppliedFlash(true);
    setTimeout(() => setAppliedFlash(false), 1800);
  };

  return (
    <div className={`cc-voice-box ${compact ? "compact" : ""} ${isRecording ? "recording" : ""}`}>
      <div className="cc-voice-header">
        <div className="cc-voice-title-row">
          <div className={`cc-voice-badge-icon ${isRecording ? "live" : ""}`}>
            <Volume2 size={18} />
          </div>
          <div>
            <h4>{title}</h4>
            <p>{subtitle}</p>
          </div>
        </div>

        <div className="cc-voice-lang-wrap">
          <Languages size={15} />
          <select
            className="cc-select cc-voice-lang-select"
            value={language}
            onChange={(e) => handleLanguageSelect(e.target.value)}
            disabled={isRecording || isTranslating}
            aria-label="Voice recognition language"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Mic Studio & Waveform */}
      <div className="cc-voice-studio">
        <div className="cc-voice-mic-stage">
          <button
            type="button"
            className={`cc-mic-orb ${isRecording ? "active" : ""}`}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isTranslating}
            aria-label={isRecording ? "Stop voice recording" : "Start voice recording"}
          >
            {isRecording && <span className="cc-mic-pulse-ring" />}
            {isRecording && <span className="cc-mic-pulse-ring delayed" />}
            {isTranslating ? (
              <Loader2 size={24} className="cc-spin-icon" />
            ) : isRecording ? (
              <MicOff size={24} />
            ) : (
              <Mic size={24} />
            )}
          </button>

          <div className="cc-voice-live-meta">
            <div className="cc-voice-indicator-row">
              {isRecording ? (
                <span className="cc-live-pill">
                  <span className="cc-live-dot" />
                  Recording Live
                </span>
              ) : isTranslating ? (
                <span className="cc-badge cc-badge-primary">
                  <Loader2 size={12} className="cc-spin-icon" />
                  Translating...
                </span>
              ) : (
                <span className="cc-badge cc-badge-neutral">
                  Ready · {LANGUAGES.find((l) => l.code === language)?.label}
                </span>
              )}
            </div>

            <div
              className={`cc-waveform ${isRecording ? "animating" : ""}`}
              aria-hidden="true"
            >
              {waveformBars.map((height, idx) => (
                <span
                  key={idx}
                  className="cc-wave-bar"
                  style={{
                    height: isRecording ? `${height}%` : "22%",
                    animationDelay: `${(idx % 6) * 0.09}s`
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="cc-voice-controls-row">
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

          <button
            type="button"
            className="cc-btn cc-btn-secondary cc-btn-sm"
            onClick={handleRetry}
            disabled={isTranslating}
          >
            <RotateCcw size={14} />
            Retry
          </button>

          <button
            type="button"
            className="cc-btn cc-btn-secondary cc-btn-sm"
            onClick={handleClear}
            disabled={!transcript && !rawTranscript && !error}
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      </div>

      {/* Live Interim Caption */}
      {isRecording && rawTranscript && (
        <div className="cc-voice-interim">
          <span>Hearing:</span> {rawTranscript}
        </div>
      )}

      {/* Status & Errors */}
      {statusMessage && !error && (
        <p className="cc-voice-status">{statusMessage}</p>
      )}

      {error && (
        <div className="cc-alert cc-alert-error cc-voice-error" role="alert">
          <AlertCircle size={16} />
          <span style={{ flex: 1 }}>{error}</span>
          {permissionDenied && (
            <button
              type="button"
              className="cc-btn cc-btn-secondary cc-btn-sm"
              onClick={handleRetry}
            >
              Retry Mic
            </button>
          )}
        </div>
      )}

      {/* Editable Recognized Text */}
      <div className="cc-voice-editor">
        <div className="cc-voice-editor-head">
          <label className="cc-label" htmlFor="cc-voice-transcript">
            Recognized Speech (Editable)
          </label>
          {language !== "en-IN" && (
            <span className="cc-voice-translate-hint">
              Hindi &amp; Odia speech is translated to English via CareConnect AI
            </span>
          )}
        </div>

        <textarea
          id="cc-voice-transcript"
          className="cc-textarea cc-voice-textarea"
          value={transcript}
          onChange={(e) => {
            setTranscript(e.target.value);
            if (onChangeText) onChangeText(e.target.value);
          }}
          placeholder="Your recognized speech will appear here. You can also edit or refine it before submitting..."
        />

        {onApplyText && (
          <div className="cc-voice-apply-row">
            <button
              type="button"
              className="cc-btn cc-btn-soft cc-btn-sm"
              onClick={handleApply}
              disabled={!transcript.trim() || isTranslating}
            >
              <Check size={14} />
              {appliedFlash ? "Applied!" : applyLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default VoiceInput;
