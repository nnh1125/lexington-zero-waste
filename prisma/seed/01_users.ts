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

  // admin (email can be overridden per env)
  const adminEmail = "admin@example.com";

  // five sample borrowers

  log("Users done.");
}

main()
  .catch((e) => {
    console.error("Seed users failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
