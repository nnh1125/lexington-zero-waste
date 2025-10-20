/*
  Warnings:

  - You are about to drop the column `photoUrl` on the `Dishware` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Dishware" DROP COLUMN "photoUrl",
ADD COLUMN     "category" TEXT,
ADD COLUMN     "imageUrls" TEXT[],
ADD COLUMN     "primaryImageUrl" TEXT;
