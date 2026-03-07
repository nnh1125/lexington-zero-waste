/**
 * 01_users.ts — Seed admin + sample borrowers
 * Goal: create one admin user and five sample borrowers with realistic data
 * Run:
 *   pnpm db:seed:users
 * 
 */

import { PrismaClient, Role } from "../../src/generated/prisma"; 
import { faker } from "@faker-js/faker"; // This is a library for generating fake data

const db = new PrismaClient();
const log = (msg: string) => console.log("seeds", msg);

faker.seed(20250925);


async function main() {
  log("Seeding Users…");

  // 1. Create Admin
  const adminEmail = "admin@example.com";
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "System Admin",
      role: Role.admin,
      clerkId: "clerk_admin_seed_001", // Satisfy the missing field
    },
  });
  log(`Admin created: ${adminEmail}`);

  // 2. Create 5 Sample Borrowers
  for (let i = 0; i < 5; i++) {
    const email = faker.internet.email().toLowerCase();
    await db.user.upsert({
      where: { email },
      update: {},
      create: {
        email: email,
        name: faker.person.fullName(),
        role: Role.borrower,
        clerkId: `clerk_user_${faker.string.alphanumeric(10)}`, // Generate unique dummy ID
      },
    });
  }

  log("Users done.");
}

main()
  .catch((e) => {
    console.error("Seed users failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
