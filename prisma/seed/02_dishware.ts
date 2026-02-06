/**
 * 02_dishware.ts — Seed a small Dishware catalog 
 * Run:
 * pnpm db:seed:dishware
 */

import { PrismaClient } from "../../src/generated/prisma"; 

const db = new PrismaClient();
const log = (msg: string) => console.log("seeds", msg);

async function findOrCreateDishByName(
  name: string,
  data: any // Using any here to simplify the transition, or use db.dishware.create parameters
) {
  const existing = await db.dishware.findFirst({ where: { name } });
  if (existing) return existing;
  return db.dishware.create({ data: { name, ...data } });
}

const catalog = [
  { name: 'Plate 10"', material: "Ceramic", size: null as string | null, qtyTotal: 120, location: "Main Depot" },
  { name: 'Plate 8"',  material: "Ceramic", size: null as string | null, qtyTotal: 100, location: "Main Depot" },
  { name: "Bowl 12oz", material: "Ceramic", size: "12oz",                   qtyTotal: 80,  location: "Main Depot" },
  { name: "Cup 8oz",   material: "PLA",     size: "8oz",                    qtyTotal: 200, location: "Annex" },
  { name: "Utensil Set (Fork+Spoon)", material: "Stainless", size: null as string | null, qtyTotal: 150, location: "Annex" },
] as const;

async function main() {
  log("Seeding Dishware…");

  for (const d of catalog) {
    await findOrCreateDishByName(d.name, {
      material: d.material ?? null,
      size: d.size ?? null,
      location: d.location ?? null,
      description: "Seed item",
      primaryImageUrl: null,
      imageUrls: [],
      qtyTotal: d.qtyTotal,
      qtyBorrowed: 0,        // Explicitly set default
    });
  }
  log("Dishware done.");
}

main()
  .catch((e) => {
    console.error("Seed dishware failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());