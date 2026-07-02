"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login gagal");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 via-brand-600 to-ink-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl font-bold text-white backdrop-blur">
            AB
          </div>
          <h1 className="text-2xl font-bold text-white">Sistem Absensi Karyawan</h1>
          <p className="mt-1 text-sm text-brand-100">Masuk untuk mencatat kehadiran Anda</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-7">
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{error}</div>
          )}

          <div className="mb-4">
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              placeholder="nama@perusahaan.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="label">Password</label>
            <input
              type="password"
              required
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <div className="mt-5 rounded-xl bg-ink-50 p-3.5 text-xs text-ink-500">
            <p className="font-medium text-ink-700">Akun demo:</p>
            <p>Admin — admin@perusahaan.com / admin123</p>
            <p>Karyawan — budi@perusahaan.com / karyawan123</p>
          </div>
        </form>
      </div>
    </div>
  );
}
