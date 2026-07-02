import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

const reviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().optional(),
});

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return NextResponse.json({ message: "Belum login" }, { status: 401 });
  if (authUser.role !== "ADMIN") {
    return NextResponse.json({ message: "Akses ditolak, khusus admin" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0].message }, { status: 400 });
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({ where: { id: Number(params.id) } });
    if (!leaveRequest) {
      return NextResponse.json({ message: "Pengajuan tidak ditemukan" }, { status: 404 });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id: Number(params.id) },
      data: {
        status: parsed.data.status,
        reviewNote: parsed.data.reviewNote || null,
        reviewedById: authUser.id,
      },
    });

    // Jika disetujui, tandai tanggal-tanggal terkait sebagai IZIN/CUTI pada tabel attendance
    if (parsed.data.status === "APPROVED") {
      const attendanceStatus = leaveRequest.type === "CUTI" ? "CUTI" : "IZIN";
      const dates: Date[] = [];
      const cursor = new Date(leaveRequest.startDate);
      const end = new Date(leaveRequest.endDate);
      while (cursor <= end) {
        dates.push(new Date(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }

      for (const date of dates) {
        await prisma.attendance.upsert({
          where: { userId_date: { userId: leaveRequest.userId, date } },
          update: { status: attendanceStatus, notes: `Disetujui: ${leaveRequest.reason}` },
          create: {
            userId: leaveRequest.userId,
            date,
            status: attendanceStatus,
            notes: `Disetujui: ${leaveRequest.reason}`,
          },
        });
      }
    }

    return NextResponse.json({ message: "Status pengajuan berhasil diperbarui", leaveRequest: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
