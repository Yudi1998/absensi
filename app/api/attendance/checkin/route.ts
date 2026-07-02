import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { todayDateOnly, isLate } from "@/lib/workConfig";

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  const now = new Date();
  const today = todayDateOnly();

  const existing = await prisma.attendance.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  });

  if (existing?.checkIn) {
    return NextResponse.json({ message: "Anda sudah melakukan check-in hari ini" }, { status: 409 });
  }

  const late = isLate(now);

  const attendance = existing
    ? await prisma.attendance.update({
        where: { id: existing.id },
        data: { checkIn: now, status: late ? "TERLAMBAT" : "HADIR" },
      })
    : await prisma.attendance.create({
        data: {
          userId: user.id,
          date: today,
          checkIn: now,
          status: late ? "TERLAMBAT" : "HADIR",
        },
      });

  return NextResponse.json({
    message: late ? "Check-in berhasil (Terlambat)" : "Check-in berhasil",
    attendance,
  });
}
