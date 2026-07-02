import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest, hashPassword } from "@/lib/auth";

const createSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.enum(["ADMIN", "EMPLOYEE"]).default("EMPLOYEE"),
  employeeCode: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
});

function requireAdmin(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return { error: NextResponse.json({ message: "Belum login" }, { status: 401 }) };
  if (user.role !== "ADMIN")
    return { error: NextResponse.json({ message: "Akses ditolak, khusus admin" }, { status: 403 }) };
  return { user };
}

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const department = searchParams.get("department") || "";

  const employees = await prisma.user.findMany({
    where: {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search } },
                { email: { contains: search } },
                { employeeCode: { contains: search } },
              ],
            }
          : {},
        department ? { department } : {},
      ],
    },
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
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ employees });
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0].message }, { status: 400 });
    }

    const data = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ message: "Email sudah terdaftar" }, { status: 409 });
    }

    const hashed = await hashPassword(data.password);

    const employee = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashed,
        role: data.role,
        employeeCode: data.employeeCode || null,
        position: data.position || null,
        department: data.department || null,
        phone: data.phone || null,
      },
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

    return NextResponse.json({ message: "Karyawan berhasil ditambahkan", employee }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
