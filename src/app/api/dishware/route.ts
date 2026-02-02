import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/dishware
 * Filters by material, category, name, and minimum current availability.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const materials = searchParams.getAll("material");
    const amountAvailable = searchParams.get("amountAvailable");
    const category = searchParams.get("category");
    const name = searchParams.get("name");

    const where: any = {};

    if (materials.length > 0) {
      where.material = { in: materials };
    }

    if (category) {
      where.category = category;
    }

    if (name) {
      where.name = {
        contains: name,
        mode: "insensitive",
      };
    }

    const dishware = await prisma.dishware.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Apply amountAvailable filter in JS based on (Total - Currently Borrowed)
    let filtered = dishware;
    if (amountAvailable) {
      const amount = parseInt(amountAvailable, 10);
      filtered = dishware.filter(
        (d) => d.qtyTotal - d.qtyBorrowed >= amount
      );
    }

    return NextResponse.json(filtered, { status: 200 });
  } catch (error) {
    console.error("Error fetching dishware:", error);
    return NextResponse.json(
      { error: "Failed to fetch dishware." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/dishware
 * Creates a record matching the new schema.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      name, 
      description, 
      primaryImageUrl, 
      imageUrls, 
      category, 
      material, 
      size,      // Replaced 'ounces'
      location, 
      qtyTotal 
    } = body;

    // --- Validation ---

    if (!name || typeof name !== "string" || name.trim().length === 0 || name.trim().length > 120) {
      return NextResponse.json({ error: "Invalid 'name'. (1–120 chars required)" }, { status: 400 });
    }

    if (description && (typeof description !== "string" || description.length > 2000)) {
      return NextResponse.json({ error: "Description exceeds 2000 chars." }, { status: 400 });
    }

    const isValidUrl = (url: string) => typeof url === "string" && /^https?:\/\/.+/i.test(url);
    if (primaryImageUrl && !isValidUrl(primaryImageUrl)) {
      return NextResponse.json({ error: "Invalid primaryImageUrl URL." }, { status: 400 });
    }

    if (qtyTotal !== undefined && (!Number.isInteger(qtyTotal) || qtyTotal < 0)) {
      return NextResponse.json({ error: "qtyTotal must be a non-negative integer." }, { status: 400 });
    }

    // --- Database Operation ---

    const newDishware = await prisma.dishware.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        primaryImageUrl: primaryImageUrl || null,
        imageUrls: Array.isArray(imageUrls) ? imageUrls : [],
        category: category?.trim() || null,
        material: material?.trim() || null,
        size: size?.trim() || null, // Updated to match schema
        location: location?.trim() || null,
        qtyTotal: qtyTotal ?? 0,
        qtyBorrowed: 0, // Explicit default for new items
      },
    });

    return NextResponse.json(newDishware, { status: 201 });
  } catch (error: any) {
    console.error("Error creating dishware:", error);
    return NextResponse.json(
      { error: "Failed to create dishware." },
      { status: 500 }
    );
  }
}