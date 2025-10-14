export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const DEFAULT_LIMIT = 20;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? DEFAULT_LIMIT), 100);
  const cursor = searchParams.get("cursor"); // id of last item
  const where = {}; // add filters later (orgId, text search, etc.)

  const items = await prisma.dishware.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, primaryImageUrl: true, imageUrls: true, createdAt: true },
  });

  const hasMore = items.length > limit;
  const data = hasMore ? items.slice(0, -1) : items;
  const nextCursor = hasMore ? data[data.length - 1].id : null;

  return NextResponse.json({ items: data, nextCursor });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, description, primaryImageUrl, imageUrls, material, ounces, location, qtyTotal } = body as {
    name?: string; 
    description?: string | null; 
    primaryImageUrl?: string | null; 
    imageUrls?: string[] | null;
    material?: string | null;
    ounces?: number | null;
    location?: string | null;
    qtyTotal?: number;
  };
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  if (qtyTotal === undefined || qtyTotal < 0) return NextResponse.json({ error: "qtyTotal required and must be >= 0" }, { status: 400 });

  const dish = await prisma.dishware.create({
    data: {
      name,
      description: description ?? null,
      primaryImageUrl: primaryImageUrl ?? null,
      imageUrls: imageUrls ?? (primaryImageUrl ? [primaryImageUrl] : []),
      material: material ?? null,
      ounces: ounces ?? null,
      location: location ?? null,
      qtyTotal,
    },
    select: { id: true, name: true, primaryImageUrl: true, imageUrls: true, createdAt: true },
  });
  return NextResponse.json(dish, { status: 201 });
}
