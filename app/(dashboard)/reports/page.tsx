"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";

type Attendance = {
  id: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  user: { name: string; employeeCode: string | null; department: string | null };
};

export default function ReportsPage() {
  const [items, setItems] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [statusFilter, setStatusFilter] = useState("");

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ startDate, endDate });
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/attendance?${params.toString()}`);
    const data = await res.json();
    setItems(data.attendances || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleExport() {
    const params = new URLSearchParams({ startDate, endDate });
    window.open(`/api/attendance/export?${params.toString()}`, "_blank");
  }

  const summary = {
    hadir: items.filter((i) => i.status === "HADIR").length,
    terlambat: items.filter((i) => i.status === "TERLAMBAT").length,
    izinCuti: items.filter((i) => i.status === "IZIN" || i.status === "CUTI").length,
    alpha: items.filter((i) => i.status === "ALPHA").length,
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Laporan Absensi</h1>
          <p className="text-sm text-ink-500">Rekap kehadiran seluruh karyawan</p>
        </div>
        <button onClick={handleExport} className="btn-primary">
          ⬇ Export CSV
        </button>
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
        <div>
          <label className="label">Status</label>
          <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="HADIR">Hadir</option>
            <option value="TERLAMBAT">Terlambat</option>
            <option value="ALPHA">Alpha</option>
            <option value="IZIN">Izin</option>
            <option value="CUTI">Cuti</option>
          </select>
        </div>
        <button onClick={load} className="btn-secondary">
          Terapkan Filter
        </button>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-medium text-ink-500">Hadir</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{summary.hadir}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-ink-500">Terlambat</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{summary.terlambat}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-ink-500">Izin/Cuti</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{summary.izinCuti}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-ink-500">Alpha</p>
          <p className="mt-1 text-2xl font-bold text-red-600">{summary.alpha}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Karyawan</th>
                <th className="px-5 py-3">Jam Masuk</th>
                <th className="px-5 py-3">Jam Pulang</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-ink-400">
                    Memuat data...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-ink-400">
                    Tidak ada data
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-ink-50/60">
                    <td className="px-5 py-3 text-ink-700">
                      {new Date(item.date).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink-900">{item.user.name}</p>
                      <p className="text-xs text-ink-500">
                        {item.user.employeeCode} • {item.user.department}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {item.checkIn ? new Date(item.checkIn).toLocaleTimeString("id-ID") : "-"}
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {item.checkOut ? new Date(item.checkOut).toLocaleTimeString("id-ID") : "-"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status} />
                    </td>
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
