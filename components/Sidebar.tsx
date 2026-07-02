"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { JwtPayload } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠", roles: ["ADMIN", "EMPLOYEE"] },
  { href: "/attendance", label: "Absensi", icon: "🕒", roles: ["ADMIN", "EMPLOYEE"] },
  { href: "/leave", label: "Izin & Cuti", icon: "📝", roles: ["ADMIN", "EMPLOYEE"] },
  { href: "/employees", label: "Data Karyawan", icon: "👥", roles: ["ADMIN"] },
  { href: "/reports", label: "Laporan", icon: "📊", roles: ["ADMIN"] },
];

export default function Sidebar({ user }: { user: JwtPayload }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-ink-200 bg-white">
      <div className="flex items-center gap-3 border-b border-ink-200 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
          AB
        </div>
        <div>
          <p className="text-sm font-bold text-ink-900">Absensi App</p>
          <p className="text-xs text-ink-500">Manajemen Kehadiran</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {NAV_ITEMS.filter((item) => item.roles.includes(user.role)).map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-ink-200 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
            <p className="text-xs text-ink-500">{user.role === "ADMIN" ? "Administrator" : "Karyawan"}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-secondary w-full">
          Keluar
        </button>
      </div>
    </aside>
  );
}
