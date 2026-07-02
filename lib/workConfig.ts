export function getWorkConfig() {
  const start = process.env.WORK_START_TIME || "08:00";
  const end = process.env.WORK_END_TIME || "17:00";
  const tolerance = Number(process.env.LATE_TOLERANCE_MINUTES || 15);
  return { start, end, tolerance };
}

/**
 * Mengembalikan tanggal (tanpa jam) dalam format YYYY-MM-DD berdasarkan waktu lokal.
 */
export function todayDateOnly(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Cek apakah jam check-in melewati batas toleransi keterlambatan.
 */
export function isLate(checkInTime: Date): boolean {
  const { start, tolerance } = getWorkConfig();
  const [h, m] = start.split(":").map(Number);
  const limit = new Date(checkInTime);
  limit.setHours(h, m + tolerance, 0, 0);
  return checkInTime > limit;
}

export function formatTime(date: Date | null | undefined): string {
  if (!date) return "-";
  return new Date(date).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
