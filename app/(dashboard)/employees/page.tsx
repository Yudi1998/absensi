"use client";

import { useEffect, useState } from "react";

type Employee = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  employeeCode: string | null;
  position: string | null;
  department: string | null;
  phone: string | null;
  isActive: boolean;
};

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "EMPLOYEE" as "ADMIN" | "EMPLOYEE",
  employeeCode: "",
  position: "",
  department: "",
  phone: "",
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/employees?search=${encodeURIComponent(search)}`);
    const data = await res.json();
    setEmployees(data.employees || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEdit(emp: Employee) {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      email: emp.email,
      password: "",
      role: emp.role,
      employeeCode: emp.employeeCode || "",
      position: emp.position || "",
      department: emp.department || "",
      phone: emp.phone || "",
    });
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    const url = editingId ? `/api/employees/${editingId}` : "/api/employees";
    const method = editingId ? "PUT" : "POST";
    const payload: Record<string, unknown> = { ...form };
    if (editingId && !form.password) delete payload.password;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setFormError(data.message);
      return;
    }

    setShowForm(false);
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Yakin ingin menghapus karyawan ini?")) return;
    const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message);
      return;
    }
    load();
  }

  async function toggleActive(emp: Employee) {
    await fetch(`/api/employees/${emp.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !emp.isActive }),
    });
    load();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Data Karyawan</h1>
          <p className="text-sm text-ink-500">Kelola akun dan informasi karyawan</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + Tambah Karyawan
        </button>
      </div>

      <div className="card mb-5 flex gap-3 p-4">
        <input
          className="input"
          placeholder="Cari nama, email, atau kode karyawan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
        />
        <button onClick={load} className="btn-secondary">
          Cari
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-6 p-6">
          <h2 className="mb-4 text-lg font-bold text-ink-900">
            {editingId ? "Edit Karyawan" : "Tambah Karyawan Baru"}
          </h2>
          {formError && (
            <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{formError}</div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Nama Lengkap</label>
              <input
                required
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                required
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label">
                Password {editingId && <span className="text-ink-400">(kosongkan jika tidak diubah)</span>}
              </label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editingId ? "••••••••" : "Minimal 6 karakter"}
              />
            </div>
            <div>
              <label className="label">Role</label>
              <select
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as any })}
              >
                <option value="EMPLOYEE">Karyawan</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div>
              <label className="label">Kode Karyawan</label>
              <input
                className="input"
                value={form.employeeCode}
                onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Jabatan</label>
              <input
                className="input"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Departemen</label>
              <input
                className="input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div>
              <label className="label">No. Telepon</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Karyawan"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-5 py-3">Karyawan</th>
                <th className="px-5 py-3">Jabatan / Departemen</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-ink-400">
                    Memuat data...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-ink-400">
                    Belum ada data karyawan
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-ink-50/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink-900">{emp.name}</p>
                      <p className="text-xs text-ink-500">
                        {emp.email} {emp.employeeCode && `• ${emp.employeeCode}`}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {emp.position || "-"} <br />
                      <span className="text-xs text-ink-500">{emp.department || "-"}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge bg-ink-100 text-ink-700">
                        {emp.role === "ADMIN" ? "Admin" : "Karyawan"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => toggleActive(emp)}
                        className={`badge ${
                          emp.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                      >
                        {emp.isActive ? "Aktif" : "Nonaktif"}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(emp)} className="btn-secondary !px-3 !py-1.5 text-xs">
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id)}
                          className="btn-danger !px-3 !py-1.5 text-xs"
                        >
                          Hapus
                        </button>
                      </div>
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
