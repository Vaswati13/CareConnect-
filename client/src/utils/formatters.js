export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export function formatShortDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function formatRelativeTime(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const diffMs = Date.now() - parsed.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(value);
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getInitials(name) {
  if (!name || typeof name !== "string") return "P";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "P";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function isSameDay(dateA, dateB) {
  const a = new Date(dateA);
  const b = new Date(dateB);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isAppointmentToday(appointmentDate) {
  if (!appointmentDate) return false;
  const aptIso = new Date(appointmentDate).toISOString().slice(0, 10);
  const todayIso = new Date().toISOString().slice(0, 10);
  return aptIso === todayIso || isSameDay(appointmentDate, new Date());
}

export function isUpcomingAppointment(appointment) {
  if (!appointment) return false;
  if (!["Pending", "Confirmed"].includes(appointment.status)) return false;
  const aptDate = new Date(appointment.appointmentDate);
  if (Number.isNaN(aptDate.getTime())) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const aptDay = new Date(aptDate);
  aptDay.setHours(0, 0, 0, 0);
  return aptDay >= startOfToday;
}

export function getStatusBadgeClass(status) {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
      return "cc-badge cc-badge-confirmed";
    case "pending":
      return "cc-badge cc-badge-pending";
    case "completed":
      return "cc-badge cc-badge-completed";
    case "cancelled":
      return "cc-badge cc-badge-cancelled";
    case "waiting":
      return "cc-badge cc-badge-warning";
    case "in progress":
      return "cc-badge cc-badge-info";
    default:
      return "cc-badge cc-badge-neutral";
  }
}

export function getApiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  return err?.response?.data?.message || fallback;
}
