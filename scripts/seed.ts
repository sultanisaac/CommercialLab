import { seedDatabase } from "@/lib/db/repositories";

async function main() {
  console.log("Seeding CommercialLab demo data...");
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

