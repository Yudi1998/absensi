import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { parseDateOnly, todayDateOnly } from "@/lib/workConfig";

export async function GET(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const userId = searchParams.get("userId");
  const status = searchParams.get("status");
  const todayOnly = searchParams.get("today") === "true";

  const where: Record<string, unknown> = {};

  // Karyawan hanya bisa melihat data miliknya sendiri
  if (authUser.role !== "ADMIN") {
    where.userId = authUser.id;
  } else if (userId) {
    where.userId = Number(userId);
  }

  if (todayOnly) {
    where.date = todayDateOnly();
  } else if (startDate && endDate) {
    where.date = { gte: parseDateOnly(startDate), lte: parseDateOnly(endDate) };
  }

  if (status) where.status = status;

  const attendances = await prisma.attendance.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true, employeeCode: true, department: true, position: true },
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: todayOnly ? 1 : 500,
  });

  return NextResponse.json({ attendances });
}
