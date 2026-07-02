import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { parseDateOnly, formatTime } from "@/lib/workConfig";

export async function GET(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });
  if (authUser.role !== "ADMIN") {
    return NextResponse.json({ message: "Akses ditolak, khusus admin" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const where: Record<string, unknown> = {};
  if (startDate && endDate) {
    where.date = { gte: parseDateOnly(startDate), lte: parseDateOnly(endDate) };
  }

  const attendances = await prisma.attendance.findMany({
    where,
    include: { user: { select: { name: true, employeeCode: true, department: true } } },
    orderBy: [{ date: "asc" }],
  });

  const header = [
    "Tanggal",
    "Kode Karyawan",
    "Nama",
    "Departemen",
    "Jam Masuk",
    "Jam Pulang",
    "Status",
    "Catatan",
  ];

  const rows = attendances.map((a) => [
    new Date(a.date).toLocaleDateString("id-ID"),
    a.user.employeeCode ?? "-",
    a.user.name,
    a.user.department ?? "-",
    formatTime(a.checkIn),
    formatTime(a.checkOut),
    a.status,
    a.notes ?? "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const bom = "\uFEFF"; // agar Excel membaca UTF-8 dengan benar
  return new NextResponse(bom + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-absensi.csv"`,
    },
  });
}
