"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

type AdminStats = {
  totalEmployees: number;
  hadir: number;
  terlambat: number;
  izinCuti: number;
  belumAbsen: number;
  pendingLeaves: number;
  weekly: { date: string; hadir: number; terlambat: number; izin: number }[];
};

type EmployeeStats = {
  checkedInToday: boolean;
  checkedOutToday: boolean;
  todayStatus: string | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  hadirBulanIni: number;
  terlambatBulanIni: number;
  izinBulanIni: number;
  myPendingLeaves: number;
};

function StatCard({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-ink-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE" | null>(null);
  const [name, setName] = useState("");
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [empStats, setEmpStats] = useState<EmployeeStats | null>(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");

  async function loadAll() {
    const meRes = await fetch("/api/auth/me");
    const meData = await meRes.json();
    setRole(meData.user.role);
    setName(meData.user.name);

    const statsRes = await fetch("/api/dashboard/stats");
    const statsData = await statsRes.json();
    if (meData.user.role === "ADMIN") setAdminStats(statsData);
    else setEmpStats(statsData);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCheckIn() {
    setChecking(true);
    setMessage("");
    const res = await fetch("/api/attendance/checkin", { method: "POST" });
    const data = await res.json();
    setMessage(data.message);
    setChecking(false);
    loadAll();
  }

  async function handleCheckOut() {
    setChecking(true);
    setMessage("");
    const res = await fetch("/api/attendance/checkout", { method: "POST" });
    const data = await res.json();
    setMessage(data.message);
    setChecking(false);
    loadAll();
  }

  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Halo, {name || "..."} 👋</h1>
        <p className="text-sm text-ink-500">{todayLabel}</p>
      </div>

      {role === "EMPLOYEE" && empStats && (
        <>
          <div className="card mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-medium text-ink-500">Status hari ini</p>
              <p className="mt-1 text-xl font-bold text-ink-900">
                {empStats.todayStatus
                  ? empStats.todayStatus === "TERLAMBAT"
                    ? "Terlambat"
                    : empStats.todayStatus
                  : "Belum absen"}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                Masuk: {empStats.checkInTime ? new Date(empStats.checkInTime).toLocaleTimeString("id-ID") : "-"}
                {"  •  "}
                Pulang: {empStats.checkOutTime ? new Date(empStats.checkOutTime).toLocaleTimeString("id-ID") : "-"}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCheckIn}
                disabled={checking || empStats.checkedInToday}
                className="btn-primary"
              >
                Check-in
              </button>
              <button
                onClick={handleCheckOut}
                disabled={checking || !empStats.checkedInToday || empStats.checkedOutToday}
                className="btn-secondary"
              >
                Check-out
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-6 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-700">{message}</div>
          )}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Hadir bulan ini" value={empStats.hadirBulanIni} tone="text-emerald-600" />
            <StatCard label="Terlambat" value={empStats.terlambatBulanIni} tone="text-amber-600" />
            <StatCard label="Izin/Cuti" value={empStats.izinBulanIni} tone="text-blue-600" />
            <StatCard label="Pengajuan pending" value={empStats.myPendingLeaves} tone="text-ink-900" />
          </div>
        </>
      )}

      {role === "ADMIN" && adminStats && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <StatCard label="Total Karyawan" value={adminStats.totalEmployees} tone="text-ink-900" />
            <StatCard label="Hadir Hari Ini" value={adminStats.hadir} tone="text-emerald-600" />
            <StatCard label="Terlambat" value={adminStats.terlambat} tone="text-amber-600" />
            <StatCard label="Izin/Cuti" value={adminStats.izinCuti} tone="text-blue-600" />
            <StatCard label="Belum Absen" value={adminStats.belumAbsen} tone="text-red-600" />
          </div>

          {adminStats.pendingLeaves > 0 && (
            <div className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Ada {adminStats.pendingLeaves} pengajuan izin/cuti yang menunggu persetujuan Anda.
            </div>
          )}

          <div className="card mt-6 p-6">
            <h2 className="mb-4 text-lg font-bold text-ink-900">Rekap 7 Hari Terakhir</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={adminStats.weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => new Date(d).toLocaleDateString("id-ID", { weekday: "short" })}
                  fontSize={12}
                />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip labelFormatter={(d) => new Date(d).toLocaleDateString("id-ID")} />
                <Legend />
                <Bar dataKey="hadir" name="Hadir" fill="#2f5cf5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="terlambat" name="Terlambat" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="izin" name="Izin/Cuti" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
