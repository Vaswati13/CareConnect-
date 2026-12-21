import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { getStatusBadgeClass } from "../../utils/formatters";

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="cc-page-header">
      <div>
        <h1 className="cc-page-title">{title}</h1>
        {subtitle && <p className="cc-page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="cc-page-actions">{actions}</div>}
    </div>
  );
}

export function AnimatedCounter({ value = 0, duration = 650 }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let rafId;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return <span>{displayValue}</span>;
}

export function LoadingState({ message = "Loading data...", rows = 3 }) {
  return (
    <div className="cc-card cc-card-padded" role="status" aria-live="polite">
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div className="cc-spinner" />
        <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
          {message}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="cc-skeleton"
            style={{ height: 42, width: `${100 - idx * 6}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="cc-page" role="status" aria-label="Loading dashboard">
      <div className="cc-skeleton" style={{ height: 176, borderRadius: 20 }} />
      <div className="cc-skeleton-grid">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="cc-skeleton"
            style={{ height: 126, borderRadius: 18 }}
          />
        ))}
      </div>
      <div className="cc-skeleton" style={{ height: 240, borderRadius: 18 }} />
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="cc-alert cc-alert-error" role="alert">
      <AlertCircle size={18} />
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="cc-btn cc-btn-secondary cc-btn-sm"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function SuccessBanner({ message }) {
  if (!message) return null;
  return (
    <div className="cc-alert cc-alert-success" role="status">
      <CheckCircle2 size={18} />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="cc-empty-state">
      {Icon && (
        <div className="cc-empty-icon">
          <Icon size={22} />
        </div>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="cc-btn cc-btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={getStatusBadgeClass(status)}>
      <span className="cc-badge-dot" />
      {status || "Unknown"}
    </span>
  );
}
