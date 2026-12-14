export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  try {
    const [year, month, day] = dateString.split("T")[0].split("-").map(Number);
    if (!year || !month || !day) return dateString;
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function formatTime(utcTimestamp: string | null | undefined): string {
  if (!utcTimestamp) return "";
  try {
    const date = new Date(utcTimestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function parseLocalDate(
  dateString: string | null | undefined
): Date | null {
  if (!dateString) return null;
  const datePart = dateString.trim().split("T")[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function addLocalDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function getRelativeDateParts(
  dateString: string | null | undefined
): { prefix: string | null; formatted: string } {
  const parsed = parseLocalDate(dateString);
  if (!parsed) {
    return {
      prefix: null,
      formatted: dateString?.trim() || "Select date",
    };
  }

  const now = new Date();
  const todayIso = getLocalDateString(now);
  const yesterdayIso = getLocalDateString(addLocalDays(now, -1));
  const tomorrowIso = getLocalDateString(addLocalDays(now, 1));
  const normalized = getLocalDateString(parsed);

  if (
    normalized === todayIso ||
    normalized === yesterdayIso ||
    normalized === tomorrowIso
  ) {
    const prefix =
      normalized === todayIso
        ? "Today"
        : normalized === yesterdayIso
        ? "Yesterday"
        : "Tomorrow";
    return {
      prefix,
      formatted: parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
  }

  return {
    prefix: null,
    formatted: parsed.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

export function isOverdue(dateString: string | null | undefined): boolean {
  if (!dateString) return false;
  try {
    const today = getLocalDateString();
    return dateString.split("T")[0] < today;
  } catch {
    return false;
  }
}
