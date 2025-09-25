-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('admin', 'borrower');

-- CreateEnum
CREATE TYPE "public"."BorrowStatus" AS ENUM ('pending', 'picked_up', 'returned');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "clerkId" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL DEFAULT 'borrower',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "city" TEXT,
    "orgs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Dishware" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "material" TEXT,
    "ounces" INTEGER,
    "location" TEXT,
    "photoUrl" TEXT,
    "description" TEXT,
    "qtyTotal" INTEGER NOT NULL,
    "qtyBorrowed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dishware_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Borrow" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "pickupAt" TIMESTAMP(3) NOT NULL,
    "returnDueAt" TIMESTAMP(3) NOT NULL,
    "status" "public"."BorrowStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Borrow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."BorrowItem" (
    "id" TEXT NOT NULL,
    "borrowId" TEXT NOT NULL,
    "dishwareId" TEXT NOT NULL,
    "qtyRequested" INTEGER NOT NULL,
    "qtyReturned" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "BorrowItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkId_key" ON "public"."User"("clerkId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE INDEX "Borrow_userId_pickupAt_idx" ON "public"."Borrow"("userId", "pickupAt");

-- CreateIndex
CREATE INDEX "Borrow_returnDueAt_idx" ON "public"."Borrow"("returnDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "BorrowItem_borrowId_dishwareId_key" ON "public"."BorrowItem"("borrowId", "dishwareId");

-- AddForeignKey
ALTER TABLE "public"."Borrow" ADD CONSTRAINT "Borrow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BorrowItem" ADD CONSTRAINT "BorrowItem_borrowId_fkey" FOREIGN KEY ("borrowId") REFERENCES "public"."Borrow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BorrowItem" ADD CONSTRAINT "BorrowItem_dishwareId_fkey" FOREIGN KEY ("dishwareId") REFERENCES "public"."Dishware"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
