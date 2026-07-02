import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const employeePassword = await bcrypt.hash("karyawan123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@perusahaan.com" },
    update: {},
    create: {
      name: "Administrator",
      email: "admin@perusahaan.com",
      password: adminPassword,
      role: "ADMIN",
      employeeCode: "ADM001",
      position: "System Administrator",
      department: "IT",
      isActive: true,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: "budi@perusahaan.com" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "budi@perusahaan.com",
      password: employeePassword,
      role: "EMPLOYEE",
      employeeCode: "EMP001",
      position: "Staff Operasional",
      department: "Operasional",
      phone: "081234567890",
      isActive: true,
    },
  });

  console.log("✅ Seed selesai:");
  console.log(`   Admin    -> email: ${admin.email} / password: admin123`);
  console.log(`   Karyawan -> email: ${employee.email} / password: karyawan123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
