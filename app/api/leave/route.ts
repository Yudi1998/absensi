import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { parseDateOnly } from "@/lib/workConfig";

const createSchema = z.object({
  type: z.enum(["IZIN", "SAKIT", "CUTI"]),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(5, "Alasan minimal 5 karakter"),
});

export async function GET(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (authUser.role !== "ADMIN") where.userId = authUser.id;
  if (status) where.status = status;

  const leaveRequests = await prisma.leaveRequest.findMany({
    where,
    include: {
      user: { select: { name: true, employeeCode: true, department: true } },
      reviewedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ leaveRequests });
}

export async function POST(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0].message }, { status: 400 });
    }

    const { type, startDate, endDate, reason } = parsed.data;

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId: authUser.id,
        type,
        startDate: parseDateOnly(startDate),
        endDate: parseDateOnly(endDate),
        reason,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { message: "Pengajuan berhasil dikirim, menunggu persetujuan admin", leaveRequest },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
