"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";

type Attendance = {
  id: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  notes: string | null;
  user: { name: string; employeeCode: string | null; department: string | null };
};

export default function AttendancePage() {
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE" | null>(null);
  const [items, setItems] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));

  async function load() {
    setLoading(true);
    const meRes = await fetch("/api/auth/me");
    const meData = await meRes.json();
    setRole(meData.user.role);

    const res = await fetch(`/api/attendance?startDate=${startDate}&endDate=${endDate}`);
    const data = await res.json();
    setItems(data.attendances || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Riwayat Absensi</h1>
          <p className="text-sm text-ink-500">
            {role === "ADMIN" ? "Menampilkan absensi seluruh karyawan" : "Menampilkan absensi Anda"}
          </p>
        </div>
      </div>

      <div className="card mb-5 flex flex-wrap items-end gap-3 p-4">
        <div>
          <label className="label">Dari tanggal</label>
          <input
            type="date"
            className="input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Sampai tanggal</label>
          <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <button onClick={load} className="btn-primary">
          Terapkan Filter
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                {role === "ADMIN" && <th className="px-5 py-3">Karyawan</th>}
                <th className="px-5 py-3">Jam Masuk</th>
                <th className="px-5 py-3">Jam Pulang</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Catatan</th>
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
                    Tidak ada data absensi pada rentang tanggal ini
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-ink-50/60">
                    <td className="px-5 py-3 text-ink-700">
                      {new Date(item.date).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    {role === "ADMIN" && (
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink-900">{item.user.name}</p>
                        <p className="text-xs text-ink-500">
                          {item.user.employeeCode} • {item.user.department}
                        </p>
                      </td>
                    )}
                    <td className="px-5 py-3 text-ink-700">
                      {item.checkIn ? new Date(item.checkIn).toLocaleTimeString("id-ID") : "-"}
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {item.checkOut ? new Date(item.checkOut).toLocaleTimeString("id-ID") : "-"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3 text-ink-500">{item.notes || "-"}</td>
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
