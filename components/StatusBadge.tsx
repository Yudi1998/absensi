const STYLES: Record<string, string> = {
  HADIR: "bg-emerald-50 text-emerald-700",
  TERLAMBAT: "bg-amber-50 text-amber-700",
  ALPHA: "bg-red-50 text-red-700",
  IZIN: "bg-blue-50 text-blue-700",
  CUTI: "bg-violet-50 text-violet-700",
  LIBUR: "bg-ink-100 text-ink-600",
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
};

const LABELS: Record<string, string> = {
  HADIR: "Hadir",
  TERLAMBAT: "Terlambat",
  ALPHA: "Alpha",
  IZIN: "Izin",
  CUTI: "Cuti",
  LIBUR: "Libur",
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${STYLES[status] ?? "bg-ink-100 text-ink-600"}`}>
      {LABELS[status] ?? status}
    </span>
  );
}
