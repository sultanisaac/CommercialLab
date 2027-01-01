import fs from "fs";
import path from "path";

function loadEnvFile(filename: string) {
  const fullPath = path.join(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const { getStore } = await import("@/lib/db/store");
  const { seedDatabase } = await import("@/lib/db/repositories");

  const store = getStore();
  console.log(`Seeding CommercialLab demo data into [${store.mode}] backend...`);
  await seedDatabase(true);
  console.log("Done. Demo accounts ready:");
  console.log("  Client: client@commerciallab.id / Client123!");
  console.log("  Staff:  staff@commerciallab.id / Staff123!");
  console.log("  Admin:  admin@commerciallab.id / Admin123!");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
