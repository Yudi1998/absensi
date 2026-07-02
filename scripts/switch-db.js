/**
 * Script untuk mengganti provider database aktif (MySQL / PostgreSQL).
 * Penggunaan:
 *   node scripts/switch-db.js mysql
 *   node scripts/switch-db.js postgresql
 *
 * Script ini akan menyalin prisma/<provider>/schema.prisma menjadi prisma/schema.prisma
 */
const fs = require("fs");
const path = require("path");

const provider = process.argv[2];

if (!provider || !["mysql", "postgresql"].includes(provider)) {
  console.error("❌ Provider tidak valid. Gunakan: mysql atau postgresql");
  console.error("   Contoh: node scripts/switch-db.js mysql");
  process.exit(1);
}

const sourcePath = path.join(__dirname, "..", "prisma", provider, "schema.prisma");
const targetPath = path.join(__dirname, "..", "prisma", "schema.prisma");

if (!fs.existsSync(sourcePath)) {
  console.error(`❌ Schema tidak ditemukan di ${sourcePath}`);
  process.exit(1);
}

fs.copyFileSync(sourcePath, targetPath);

console.log(`✅ Aktif menggunakan schema: ${provider}`);
console.log(`   Disalin dari prisma/${provider}/schema.prisma -> prisma/schema.prisma`);
console.log("");
console.log("Langkah selanjutnya:");
console.log(`  1. Pastikan DATABASE_URL di file .env sesuai dengan format ${provider}`);
console.log(`  2. Set DB_PROVIDER=${provider} di file .env`);
console.log("  3. Jalankan: npm run db:generate");
console.log("  4. Jalankan: npm run db:push   (atau npm run db:migrate)");
console.log("  5. (Opsional) Jalankan: npm run db:seed");
