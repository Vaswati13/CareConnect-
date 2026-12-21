import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Quote
} from "lucide-react";

import "./LandingPage.css";

const HEALTH_QUOTES = [
  {
    text: "Wherever the art of medicine is loved, there is also a love of humanity.",
    author: "Hippocrates"
  },
  {
    text: "The greatest wealth is health — connected care makes every heartbeat count.",
    author: "CareConnect Clinical Vision"
  },
  {
    text: "Healing thrives where compassionate doctors, dedicated nurses, and empowered patients meet.",
    author: "Modern Healthcare Pledge"
  }
];

function LandingPage() {
  const navigate = useNavigate();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % HEALTH_QUOTES.length);
    }, 4600);

    return () => clearInterval(intervalId);
  }, []);

  const handleGetStarted = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    setTimeout(() => {
      navigate("/portals", { state: { fromLanding: true } });
    }, 820);
  };

  const activeQuote = HEALTH_QUOTES[quoteIndex];

  return (
    <div
      className={`cc-landing-page ${isTransitioning ? "is-exiting" : ""}`}
    >
      {/* Ambient Aurora & Architectural Background */}
      <div className="cc-landing-aurora aurora-one" aria-hidden="true" />
      <div className="cc-landing-aurora aurora-two" aria-hidden="true" />
      <div className="cc-landing-aurora aurora-three" aria-hidden="true" />
      <div className="cc-landing-grid" aria-hidden="true" />

      {/* Main Animated Stage */}
      <main className="cc-landing-main">
        {/* Scene 1: the hospital appears, followed by its care team. */}
        <section
          className="cc-landing-scene"
          aria-label="Animated healthcare scene with hospitals, doctor, and nurses"
        >
          <div className="cc-scene-halo" aria-hidden="true" />

          <svg
            className="cc-scene-svg"
            viewBox="0 0 920 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Hospital skyline with arriving doctor and nurses"
          >
            <defs>
              <linearGradient id="hospMainGrad" x1="460" y1="55" x2="460" y2="375" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0f5f58" />
                <stop offset="55%" stopColor="#073b36" />
                <stop offset="100%" stopColor="#03211e" />
              </linearGradient>
              <linearGradient id="hospSideGrad" x1="0" y1="120" x2="0" y2="375" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#134e4a" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#042624" stopOpacity="0.98" />
              </linearGradient>
              <linearGradient id="hospWingGrad" x1="0" y1="150" x2="0" y2="375" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#134e4a" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#042624" stopOpacity="0.98" />
              </linearGradient>
              <linearGradient id="windowGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.5" />
              </linearGradient>
              <linearGradient id="coatWhite" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#dff4ef" />
              </linearGradient>
              <linearGradient id="nurseScrubTeal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#0d9488" />
              </linearGradient>
              <linearGradient id="nurseScrubMint" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#99f6e4" />
                <stop offset="100%" stopColor="#0d9488" />
              </linearGradient>
              <linearGradient id="horizonGlow" x1="100" y1="372" x2="820" y2="372" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
                <stop offset="50%" stopColor="#5eead4" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* STEP 1: Hospitals Appear in Animation */}
            <g className="cc-stage-hospitals">
              {/* Left Hospital Wing */}
              <g className="cc-hosp-wing-left">
                <rect x="125" y="168" width="160" height="204" rx="5" fill="url(#hospWingGrad)" stroke="rgba(165, 243, 252, 0.24)" strokeWidth="1.5" />
                <rect x="150" y="192" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.8" />
                <rect x="192" y="192" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.55" />
                <rect x="234" y="192" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.85" />
                <rect x="150" y="230" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.5" />
                <rect x="192" y="230" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.9" />
                <rect x="234" y="230" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.65" />
                <rect x="150" y="268" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.78" />
                <rect x="192" y="268" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.52" />
                <rect x="234" y="268" width="24" height="20" rx="2" fill="url(#windowGlow)" opacity="0.82" />
              </g>

              {/* Right Hospital Wing */}
              <g className="cc-hosp-wing-right">
                <rect x="635" y="152" width="165" height="220" rx="5" fill="url(#hospSideGrad)" stroke="rgba(153, 246, 228, 0.26)" strokeWidth="1.5" />
                <rect x="662" y="178" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.82" />
                <rect x="705" y="178" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.58" />
                <rect x="748" y="178" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.88" />
                <rect x="662" y="216" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.6" />
                <rect x="705" y="216" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.9" />
                <rect x="748" y="216" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.54" />
                <rect x="662" y="254" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.85" />
                <rect x="705" y="254" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.65" />
                <rect x="748" y="254" width="26" height="20" rx="2" fill="url(#windowGlow)" opacity="0.78" />
              </g>

              {/* Central Main Hospital Tower */}
              <g className="cc-hosp-center">
                <rect x="298" y="84" width="324" height="288" rx="6" fill="url(#hospMainGrad)" stroke="rgba(153, 246, 228, 0.34)" strokeWidth="1.8" />
                {/* Rooftop Medical Sign */}
                <rect x="418" y="42" width="84" height="44" rx="5" fill="#064e46" stroke="#5eead4" strokeWidth="1.6" />
                <path className="cc-hosp-cross" d="M454 52H466V60H474V72H466V80H454V72H446V60H454V52Z" fill="#5eead4" />

                {/* Upper Hospital Windows */}
                <rect x="332" y="114" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.88" />
                <rect x="394" y="114" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.68" />
                <rect x="482" y="114" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.78" />
                <rect x="544" y="114" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.92" />

                <rect x="332" y="156" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.65" />
                <rect x="394" y="156" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.9" />
                <rect x="482" y="156" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.86" />
                <rect x="544" y="156" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.62" />

                <rect x="332" y="198" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.85" />
                <rect x="394" y="198" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.62" />
                <rect x="482" y="198" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.72" />
                <rect x="544" y="198" width="44" height="26" rx="5" fill="url(#windowGlow)" opacity="0.88" />

                {/* Glowing Hospital Glass Entrance */}
                <rect x="396" y="256" width="128" height="116" rx="5" fill="rgba(153, 246, 228, 0.16)" stroke="rgba(153, 246, 228, 0.45)" strokeWidth="1.5" />
                <line x1="460" y1="256" x2="460" y2="372" stroke="rgba(153, 246, 228, 0.4)" strokeWidth="1.5" />
              </g>
            </g>

            {/* Horizon Ground Line */}
            <rect x="75" y="370" width="770" height="3" rx="2" fill="url(#horizonGlow)" className="cc-stage-horizon" />

            {/* STEP 2: Doctor & Nurses Entry in Animation */}
            {/* Lead Nurse (Enters smoothly from Right-Center) */}
            <g className="cc-stage-nurse-right">
              <g className="cc-character-bob-slow">
                <ellipse cx="592" cy="372" rx="34" ry="7" fill="rgba(2, 24, 22, 0.55)" />
                {/* Legs */}
                <rect x="576" y="308" width="12" height="60" rx="6" fill="#0f766e" />
                <rect x="596" y="308" width="12" height="60" rx="6" fill="#0f766e" />
                {/* Scrubs Body */}
                <path d="M562 232C562 216 575 206 592 206C609 206 622 216 622 232L626 312H558L562 232Z" fill="url(#nurseScrubTeal)" />
                {/* Nurse Collar & Badge */}
                <path d="M580 206L592 224L604 206" fill="#ccfbf1" />
                <rect x="600" y="246" width="14" height="10" rx="2.5" fill="#ffffff" />
                {/* Arms & Clipboard */}
                <path d="M562 224L542 266L564 276" stroke="#2dd4bf" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M622 224L638 264L618 274" stroke="#14b8a6" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="548" y="256" width="26" height="34" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="1.5" />
                <line x1="554" y1="266" x2="568" y2="266" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="554" y1="274" x2="566" y2="274" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" />
                {/* Natural, understated profile; facial details are intentionally omitted. */}
                <circle cx="592" cy="180" r="16" fill="#e9b995" />
                <path d="M576 178C576 162 584 154 594 154C605 154 612 162 609 176C604 168 599 165 591 165C585 165 580 170 576 178Z" fill="#332b28" />
              </g>
            </g>

            {/* Care Specialist Nurse (Enters smoothly from Left-Center) */}
            <g className="cc-stage-nurse-left">
              <g className="cc-character-bob-alt">
                <ellipse cx="328" cy="372" rx="34" ry="7" fill="rgba(2, 24, 22, 0.55)" />
                {/* Legs */}
                <rect x="312" y="308" width="12" height="60" rx="6" fill="#0f5f58" />
                <rect x="332" y="308" width="12" height="60" rx="6" fill="#0f5f58" />
                {/* Scrubs Body */}
                <path d="M298 234C298 217 311 206 328 206C345 206 358 217 358 234L362 312H294L298 234Z" fill="url(#nurseScrubMint)" />
                <path d="M316 206L328 224L340 206" fill="#d1fae5" />
                <rect x="336" y="246" width="14" height="10" rx="2.5" fill="#ffffff" />
                {/* Arms & Tablet */}
                <path d="M298 224L280 264L304 274" stroke="#67e8f9" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M358 224L374 264L352 276" stroke="#0d9488" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="340" y="256" width="28" height="22" rx="4" fill="#0f172a" stroke="#67e8f9" strokeWidth="1.5" />
                <path d="M345 268L350 268L353 262L357 272L360 267L364 267" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                {/* Natural profile and clean scrub silhouette. */}
                <circle cx="328" cy="180" r="16" fill="#dca987" />
                <path d="M312 178C312 162 320 154 330 154C341 154 348 162 345 176C340 168 335 165 327 165C321 165 316 170 312 178Z" fill="#302b2a" />
              </g>
            </g>

            {/* Primary Doctor (Center Hero Entry) */}
            <g className="cc-stage-doctor">
              <g className="cc-character-bob">
                <ellipse cx="460" cy="374" rx="46" ry="8" fill="rgba(2, 24, 22, 0.6)" />
                {/* Trousers */}
                <rect x="440" y="298" width="15" height="72" rx="7" fill="#0f3d38" />
                <rect x="465" y="298" width="15" height="72" rx="7" fill="#0f3d38" />
                {/* Teal Shirt Inner */}
                <path d="M438 198H482L476 296H444L438 198Z" fill="#0d9488" />
                {/* White Lab Coat */}
                <path d="M416 218C416 202 430 194 446 194L456 238V316H412L416 218Z" fill="url(#coatWhite)" />
                <path d="M504 218C504 202 490 194 474 194L464 238V316H508L504 218Z" fill="url(#coatWhite)" />
                {/* Arms */}
                <path d="M416 214L394 260L422 272" stroke="#ffffff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M504 214L526 260L496 272" stroke="#e8f7f3" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
                {/* Medical Tablet */}
                <rect x="478" y="254" width="34" height="26" rx="5" fill="#064e46" stroke="#5eead4" strokeWidth="1.6" />
                <circle cx="495" cy="267" r="6" fill="rgba(94, 234, 212, 0.22)" />
                <path d="M495 263V271M491 267H499" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" />
                {/* Stethoscope */}
                <path d="M438 196C432 232 440 250 460 250C480 250 488 232 482 196" stroke="#134e4a" strokeWidth="4" strokeLinecap="round" />
                <circle cx="460" cy="252" r="7" fill="#5eead4" stroke="#042f2b" strokeWidth="2" />
                {/* Refined profile without exaggerated facial features. */}
                <circle cx="460" cy="166" r="18" fill="#e7b895" />
                <path d="M442 164C442 148 450 140 461 140C472 140 479 148 478 163C472 153 466 151 458 151C451 152 446 157 442 164Z" fill="#2b2623" />
              </g>
            </g>
          </svg>
        </section>

        {/* Scene 2: the CareConnect identity appears after the care team fades. */}
        <section className="cc-landing-content">
          <span className="cc-landing-eyebrow">
            <Sparkles size={14} />
            CARE THAT CONNECTS
          </span>

          {/* Designed Animated Website Name: CAREconnect */}
          <h1 className="cc-landing-wordmark" aria-label="CareConnect">
            <span className="cc-word-care">CARE</span>
            <span className="cc-word-connect">connect</span>
          </h1>

          {/* Animated SVG Heartbeat Line Under Wordmark */}
          <div className="cc-wordmark-pulse-wrap" aria-hidden="true">
            <svg viewBox="0 0 320 34" fill="none" className="cc-wordmark-pulse-svg">
              <defs>
                <linearGradient id="pulseLineGrad" x1="0" y1="0" x2="320" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.1" />
                  <stop offset="35%" stopColor="#5eead4" />
                  <stop offset="65%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#99f6e4" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              <path
                className="cc-pulse-path"
                d="M4 18H106L122 18L132 7L144 28L156 4L168 25L178 18H316"
                stroke="url(#pulseLineGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Animated Health Quotes Card */}
          <div className="cc-landing-quote-box" aria-live="polite">
            <Quote size={18} className="cc-quote-icon" />
            <div className="cc-quote-copy" key={quoteIndex}>
              <p>“{activeQuote.text}”</p>
              <span>— {activeQuote.author}</span>
            </div>
            <div className="cc-quote-dots" aria-hidden="true">
              {HEALTH_QUOTES.map((q, idx) => (
                <button
                  key={q.author}
                  type="button"
                  className={`cc-quote-dot ${idx === quoteIndex ? "active" : ""}`}
                  onClick={() => setQuoteIndex(idx)}
                  tabIndex={-1}
                />
              ))}
            </div>
          </div>

          {/* Get Started Button */}
          <div className="cc-landing-actions">
            <button
              type="button"
              className="cc-get-started-btn"
              onClick={handleGetStarted}
              disabled={isTransitioning}
            >
              <span>{isTransitioning ? "Opening Portals..." : "Get Started"}</span>
              <span className="cc-get-started-arrow">
                <ArrowRight size={19} />
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LandingPage;
