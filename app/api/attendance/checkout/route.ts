import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { todayDateOnly } from "@/lib/workConfig";

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  const today = todayDateOnly();

  const existing = await prisma.attendance.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  });

  if (!existing || !existing.checkIn) {
    return NextResponse.json({ message: "Anda belum melakukan check-in hari ini" }, { status: 400 });
  }

  if (existing.checkOut) {
    return NextResponse.json({ message: "Anda sudah melakukan check-out hari ini" }, { status: 409 });
  }

  const attendance = await prisma.attendance.update({
    where: { id: existing.id },
    data: { checkOut: new Date() },
  });

  return NextResponse.json({ message: "Check-out berhasil", attendance });
}
