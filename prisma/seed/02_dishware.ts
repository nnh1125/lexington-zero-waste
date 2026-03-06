/**
 * 02_dishware.ts — Seed a comprehensive Dishware catalog 
 * Run:
 * pnpm db:seed:dishware
 */

import { PrismaClient } from "../../src/generated/prisma";
import type { Prisma } from "../../src/generated/prisma";

const db = new PrismaClient();
const log = (msg: string) => console.log("seeds", msg);

async function findOrCreateDishByName(
  name: string,
  data: Omit<Prisma.DishwareCreateInput, "name">
) {
  const existing = await db.dishware.findFirst({ where: { name } });
  if (existing) return existing;
  return db.dishware.create({ data: { name, ...data } });
}

const catalog = [
  // Plates
  { name: 'Dinner Plate 10"', material: "Ceramic", size: '10"', category: "Plates", qtyTotal: 150, location: "Main Depot", description: "Classic white ceramic dinner plate" },
  { name: 'Salad Plate 8"', material: "Ceramic", size: '8"', category: "Plates", qtyTotal: 120, location: "Main Depot", description: "White ceramic salad/dessert plate" },
  { name: 'Appetizer Plate 6"', material: "Ceramic", size: '6"', category: "Plates", qtyTotal: 100, location: "Main Depot", description: "Small ceramic plate for appetizers" },
  { name: 'Oval Serving Platter', material: "Ceramic", size: '14"', category: "Plates", qtyTotal: 30, location: "Main Depot", description: "Large oval platter for serving" },
  { name: 'Bamboo Plate 9"', material: "Bamboo", size: '9"', category: "Plates", qtyTotal: 200, location: "Annex", description: "Eco-friendly bamboo dinner plate" },
  
  // Bowls
  { name: "Soup Bowl 12oz", material: "Ceramic", size: "12oz", category: "Bowls", qtyTotal: 100, location: "Main Depot", description: "Deep ceramic soup bowl" },
  { name: "Cereal Bowl 16oz", material: "Ceramic", size: "16oz", category: "Bowls", qtyTotal: 80, location: "Main Depot", description: "Standard cereal/salad bowl" },
  { name: "Serving Bowl Large", material: "Ceramic", size: "64oz", category: "Bowls", qtyTotal: 25, location: "Main Depot", description: "Large serving bowl for family-style dining" },
  { name: "Sauce Bowl 4oz", material: "Ceramic", size: "4oz", category: "Bowls", qtyTotal: 150, location: "Annex", description: "Small bowl for dips and sauces" },
  { name: "Bamboo Bowl 10oz", material: "Bamboo", size: "10oz", category: "Bowls", qtyTotal: 120, location: "Annex", description: "Eco-friendly bamboo bowl" },
  
  // Cups & Mugs
  { name: "Coffee Mug 12oz", material: "Ceramic", size: "12oz", category: "Cups", qtyTotal: 200, location: "Main Depot", description: "Classic ceramic coffee mug" },
  { name: "Tea Cup 8oz", material: "Ceramic", size: "8oz", category: "Cups", qtyTotal: 100, location: "Main Depot", description: "Elegant tea cup" },
  { name: "Tumbler 16oz", material: "Glass", size: "16oz", category: "Cups", qtyTotal: 150, location: "Main Depot", description: "Clear glass tumbler" },
  { name: "Wine Glass", material: "Glass", size: "12oz", category: "Cups", qtyTotal: 120, location: "Annex", description: "Stemmed wine glass" },
  { name: "Water Goblet", material: "Glass", size: "14oz", category: "Cups", qtyTotal: 100, location: "Annex", description: "Stemmed water goblet" },
  { name: "Compostable Cup 8oz", material: "PLA", size: "8oz", category: "Cups", qtyTotal: 300, location: "Annex", description: "Plant-based compostable cup" },
  { name: "Compostable Cup 12oz", material: "PLA", size: "12oz", category: "Cups", qtyTotal: 250, location: "Annex", description: "Plant-based compostable cup" },
  
  // Utensils
  { name: "Fork Set (50)", material: "Stainless Steel", size: null, category: "Utensils", qtyTotal: 10, location: "Main Depot", description: "Set of 50 stainless steel forks" },
  { name: "Knife Set (50)", material: "Stainless Steel", size: null, category: "Utensils", qtyTotal: 10, location: "Main Depot", description: "Set of 50 stainless steel knives" },
  { name: "Spoon Set (50)", material: "Stainless Steel", size: null, category: "Utensils", qtyTotal: 10, location: "Main Depot", description: "Set of 50 stainless steel spoons" },
  { name: "Serving Spoon Large", material: "Stainless Steel", size: "12in", category: "Utensils", qtyTotal: 40, location: "Main Depot", description: "Large serving spoon" },
  { name: "Serving Fork Large", material: "Stainless Steel", size: "12in", category: "Utensils", qtyTotal: 40, location: "Main Depot", description: "Large serving fork" },
  { name: "Tongs", material: "Stainless Steel", size: "9in", category: "Utensils", qtyTotal: 50, location: "Annex", description: "Stainless steel serving tongs" },
  { name: "Ladle", material: "Stainless Steel", size: "4oz", category: "Utensils", qtyTotal: 30, location: "Annex", description: "Soup ladle" },
  { name: "Bamboo Utensil Set (Fork+Knife+Spoon)", material: "Bamboo", size: null, category: "Utensils", qtyTotal: 200, location: "Annex", description: "Eco-friendly bamboo utensil set" },
  
  // Napkins & Linens
  { name: "Cloth Napkin White", material: "Cotton", size: '18"x18"', category: "Linens", qtyTotal: 300, location: "Main Depot", description: "White cotton cloth napkin" },
  { name: "Cloth Napkin Colored", material: "Cotton", size: '18"x18"', category: "Linens", qtyTotal: 200, location: "Main Depot", description: "Assorted color cotton napkins" },
  { name: "Table Runner", material: "Cotton", size: '14"x72"', category: "Linens", qtyTotal: 30, location: "Annex", description: "Decorative table runner" },
  
  // Serving Items
  { name: "Pitcher 64oz", material: "Glass", size: "64oz", category: "Serving", qtyTotal: 25, location: "Main Depot", description: "Glass water pitcher" },
  { name: "Carafe", material: "Glass", size: "32oz", category: "Serving", qtyTotal: 30, location: "Main Depot", description: "Glass carafe for beverages" },
  { name: "Cake Stand", material: "Ceramic", size: '12"', category: "Serving", qtyTotal: 15, location: "Annex", description: "Pedestal cake stand" },
  { name: "Tiered Serving Tray", material: "Ceramic", size: "3-tier", category: "Serving", qtyTotal: 10, location: "Annex", description: "3-tier serving tray for appetizers" },
];

async function main() {
  log("Seeding Dishware catalog…");

  for (const d of catalog) {
    await findOrCreateDishByName(d.name, {
      material: d.material ?? null,
      size: d.size ?? null,
      location: d.location ?? null,
      category: d.category ?? null,
      description: d.description ?? null,
      primaryImageUrl: null,
      imageUrls: [],
      qtyTotal: d.qtyTotal,
      qtyBorrowed: 0,
    });
    log(`  ✓ ${d.name}`);
  }
  
  log(`Dishware seeding complete! Added ${catalog.length} items.`);
}

main()
  .catch((e) => {
    console.error("Seed dishware failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());