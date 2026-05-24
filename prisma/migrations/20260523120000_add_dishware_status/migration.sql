-- CreateEnum
CREATE TYPE "public"."DishwareStatus" AS ENUM ('active', 'deleted');

-- AlterTable
ALTER TABLE "public"."Dishware" ADD COLUMN "status" "public"."DishwareStatus" NOT NULL DEFAULT 'active';
