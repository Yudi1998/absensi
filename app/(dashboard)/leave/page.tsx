"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";

type LeaveRequest = {
  id: number;
  type: "IZIN" | "SAKIT" | "CUTI";
  startDate: string;
  endDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote: string | null;
  user: { name: string; employeeCode: string | null; department: string | null };
  reviewedBy: { name: string } | null;
};

const TYPE_LABEL: Record<string, string> = { IZIN: "Izin", SAKIT: "Sakit", CUTI: "Cuti" };

export default function LeavePage() {
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE" | null>(null);
  const [items, setItems] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [type, setType] = useState<"IZIN" | "SAKIT" | "CUTI">("IZIN");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    setLoading(true);
    const meRes = await fetch("/api/auth/me");
    const meData = await meRes.json();
    setRole(meData.user.role);

    const res = await fetch("/api/leave");
    const data = await res.json();
    setItems(data.leaveRequests || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    const res = await fetch("/api/leave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, startDate, endDate, reason }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setFormError(data.message);
      return;
    }
    setShowForm(false);
    setStartDate("");
    setEndDate("");
    setReason("");
    load();
  }

  async function handleReview(id: number, status: "APPROVED" | "REJECTED") {
    const reviewNote = status === "REJECTED" ? prompt("Alasan penolakan (opsional):") || "" : "";
    await fetch(`/api/leave/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, reviewNote }),
    });
    load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Izin & Cuti</h1>
          <p className="text-sm text-ink-500">
            {role === "ADMIN" ? "Kelola pengajuan izin/cuti karyawan" : "Ajukan izin, sakit, atau cuti"}
          </p>
        </div>
        {role === "EMPLOYEE" && (
          <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
            {showForm ? "Batal" : "+ Ajukan Izin/Cuti"}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6 p-6">
          {formError && (
            <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{formError}</div>
          )}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="label">Jenis</label>
              <select className="input" value={type} onChange={(e) => setType(e.target.value as any)}>
                <option value="IZIN">Izin</option>
                <option value="SAKIT">Sakit</option>
                <option value="CUTI">Cuti</option>
              </select>
            </div>
            <div>
              <label className="label">Tanggal Mulai</label>
              <input
                type="date"
                required
                className="input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tanggal Selesai</label>
              <input
                type="date"
                required
                className="input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="label">Alasan</label>
            <textarea
              required
              className="input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Jelaskan alasan pengajuan..."
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary mt-4">
            {submitting ? "Mengirim..." : "Kirim Pengajuan"}
          </button>
        </form>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <tr>
                {role === "ADMIN" && <th className="px-5 py-3">Karyawan</th>}
                <th className="px-5 py-3">Jenis</th>
                <th className="px-5 py-3">Periode</th>
                <th className="px-5 py-3">Alasan</th>
                <th className="px-5 py-3">Status</th>
                {role === "ADMIN" && <th className="px-5 py-3">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-ink-400">
                    Memuat data...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-ink-400">
                    Belum ada pengajuan
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-ink-50/60">
                    {role === "ADMIN" && (
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink-900">{item.user.name}</p>
                        <p className="text-xs text-ink-500">
                          {item.user.employeeCode} • {item.user.department}
                        </p>
                      </td>
                    )}
                    <td className="px-5 py-3 text-ink-700">{TYPE_LABEL[item.type]}</td>
                    <td className="px-5 py-3 text-ink-700">
                      {new Date(item.startDate).toLocaleDateString("id-ID")} -{" "}
                      {new Date(item.endDate).toLocaleDateString("id-ID")}
                    </td>
                    <td className="max-w-xs px-5 py-3 text-ink-500">{item.reason}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    {role === "ADMIN" && (
                      <td className="px-5 py-3">
                        {item.status === "PENDING" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleReview(item.id, "APPROVED")}
                              className="btn-primary !px-3 !py-1.5 text-xs"
                            >
                              Setujui
                            </button>
                            <button
                              onClick={() => handleReview(item.id, "REJECTED")}
                              className="btn-danger !px-3 !py-1.5 text-xs"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-400">
                            {item.reviewedBy ? `oleh ${item.reviewedBy.name}` : "-"}
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
