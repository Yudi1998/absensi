import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { todayDateOnly } from "@/lib/workConfig";

export async function GET(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  const today = todayDateOnly();

  if (authUser.role === "ADMIN") {
    const [totalEmployees, todayAttendances, pendingLeaves] = await Promise.all([
      prisma.user.count({ where: { role: "EMPLOYEE", isActive: true } }),
      prisma.attendance.findMany({ where: { date: today }, select: { status: true, userId: true } }),
      prisma.leaveRequest.count({ where: { status: "PENDING" } }),
    ]);

    const hadir = todayAttendances.filter((a) => a.status === "HADIR").length;
    const terlambat = todayAttendances.filter((a) => a.status === "TERLAMBAT").length;
    const izinCuti = todayAttendances.filter((a) => a.status === "IZIN" || a.status === "CUTI").length;
    const sudahAbsen = todayAttendances.length;
    const belumAbsen = Math.max(totalEmployees - sudahAbsen, 0);

    // Grafik 7 hari terakhir
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const weekly = await prisma.attendance.findMany({
      where: { date: { gte: sevenDaysAgo, lte: today } },
      select: { date: true, status: true },
    });

    const weeklyMap: Record<string, { date: string; hadir: number; terlambat: number; izin: number }> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      weeklyMap[key] = { date: key, hadir: 0, terlambat: 0, izin: 0 };
    }
    weekly.forEach((a) => {
      const key = new Date(a.date).toISOString().slice(0, 10);
      if (!weeklyMap[key]) return;
      if (a.status === "HADIR") weeklyMap[key].hadir++;
      else if (a.status === "TERLAMBAT") weeklyMap[key].terlambat++;
      else if (a.status === "IZIN" || a.status === "CUTI") weeklyMap[key].izin++;
    });

    return NextResponse.json({
      totalEmployees,
      hadir,
      terlambat,
      izinCuti,
      belumAbsen,
      pendingLeaves,
      weekly: Object.values(weeklyMap),
    });
  }

  // Statistik untuk karyawan
  const [myAttendanceToday, myMonthAttendances, myPendingLeaves] = await Promise.all([
    prisma.attendance.findUnique({
      where: { userId_date: { userId: authUser.id, date: today } },
    }),
    prisma.attendance.findMany({
      where: {
        userId: authUser.id,
        date: { gte: new Date(today.getFullYear(), today.getMonth(), 1) },
      },
    }),
    prisma.leaveRequest.count({ where: { userId: authUser.id, status: "PENDING" } }),
  ]);

  const hadirBulanIni = myMonthAttendances.filter((a) => a.status === "HADIR").length;
  const terlambatBulanIni = myMonthAttendances.filter((a) => a.status === "TERLAMBAT").length;
  const izinBulanIni = myMonthAttendances.filter((a) => a.status === "IZIN" || a.status === "CUTI").length;

  return NextResponse.json({
    checkedInToday: !!myAttendanceToday?.checkIn,
    checkedOutToday: !!myAttendanceToday?.checkOut,
    todayStatus: myAttendanceToday?.status ?? null,
    checkInTime: myAttendanceToday?.checkIn ?? null,
    checkOutTime: myAttendanceToday?.checkOut ?? null,
    hadirBulanIni,
    terlambatBulanIni,
    izinBulanIni,
    myPendingLeaves,
  });
}
