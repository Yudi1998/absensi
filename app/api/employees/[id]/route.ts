import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest, hashPassword } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional().or(z.literal("")),
  role: z.enum(["ADMIN", "EMPLOYEE"]).optional(),
  employeeCode: z.string().optional().nullable(),
  position: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

function requireAdmin(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return { error: NextResponse.json({ message: "Belum login" }, { status: 401 }) };
  if (user.role !== "ADMIN")
    return { error: NextResponse.json({ message: "Akses ditolak, khusus admin" }, { status: 403 }) };
  return { user };
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const employee = await prisma.user.findUnique({
    where: { id: Number(params.id) },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      employeeCode: true,
      position: true,
      department: true,
      phone: true,
      isActive: true,
    },
  });

  if (!employee) return NextResponse.json({ message: "Karyawan tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ employee });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0].message }, { status: 400 });
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = { ...data };

    if (data.password) {
      updateData.password = await hashPassword(data.password);
    } else {
      delete updateData.password;
    }

    const employee = await prisma.user.update({
      where: { id: Number(params.id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        employeeCode: true,
        position: true,
        department: true,
        phone: true,
        isActive: true,
      },
    });

    return NextResponse.json({ message: "Data karyawan berhasil diperbarui", employee });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ message: "Email sudah digunakan" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, user } = requireAdmin(req);
  if (error) return error;

  if (user!.id === Number(params.id)) {
    return NextResponse.json({ message: "Tidak dapat menghapus akun sendiri" }, { status: 400 });
  }

  try {
    await prisma.user.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ message: "Karyawan berhasil dihapus" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Gagal menghapus karyawan" }, { status: 500 });
  }
}
