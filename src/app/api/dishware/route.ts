import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const materials = searchParams.getAll("material");
    const amountAvailable = searchParams.get("amountAvailable");
    const category = searchParams.get("category");
    const name = searchParams.get("name");

    const where: Record<string, unknown> = {};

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

    // fetch with basic filters only
    const dishware = await prisma.dishware.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // apply amountAvailable filter in JS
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
 * Creates a new dishware record.
 * Body: { name, description?, primaryImageUrl?, imageUrls?, category?, material?, size?, location?, qtyTotal? }
 * 
 * Responses:
 * 200: Returns created dishware row
 * 400: Various errors for body object requirements.
 * 500: {error: "Failed to create dishware."}
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, primaryImageUrl, imageUrls, category, material, size, location, qtyTotal } = body;

    // === Validation ===

    // 1. Validate 'name' (required, 1–120 chars)
    if (
      !name ||
      typeof name !== "string" ||
      name.trim().length === 0 ||
      name.trim().length > 120
    ) {
      return NextResponse.json(
        { error: "Invalid 'name'. Must be a non-empty string (1–120 chars)." },
        { status: 400 }
      );
    }

    // 2. Validate 'description' (optional, ≤2000 chars)
    if (description && (typeof description !== "string" || description.length > 2000)) {
      return NextResponse.json(
        { error: "Invalid 'description'. Must be ≤2000 characters." },
        { status: 400 }
      );
    }

    // URL validation helper
    const isValidUrl = (url: string) => typeof url === "string" && /^https?:\/\/.+/i.test(url);

    // 3. Validate 'primaryImageUrl' (optional, must be valid URL)
    if (primaryImageUrl && !isValidUrl(primaryImageUrl)) {
      return NextResponse.json(
        { error: "Invalid 'primaryImageUrl'. Must be a valid http(s) URL." },
        { status: 400 }
      );
    }

    // 4. Validate 'imageUrls' (optional array of valid URLs)
    if (imageUrls) {
      if (!Array.isArray(imageUrls)) {
        return NextResponse.json(
          { error: "'imageUrls' must be an array of strings." },
          { status: 400 }
        );
      }

      const allValid = imageUrls.every((url) => isValidUrl(url));
      if (!allValid) {
        return NextResponse.json(
          { error: "All entries in 'imageUrls' must be valid http(s) URLs." },
          { status: 400 }
        );
      }
    }

    // 5. Validate 'category' (optional, non-empty string)
    if (category && (typeof category !== "string" || category.trim().length === 0)) {
      return NextResponse.json(
        { error: "Invalid 'category'. Must be a non-empty string." },
        { status: 400 }
      );
    }

    // 6. Validate 'material' (optional, non-empty string)
    if (material && (typeof material !== "string" || material.trim().length === 0)) {
      return NextResponse.json(
        { error: "Invalid 'material'. Must be a non-empty string." },
        { status: 400 }
      );
    }

    // 7. Validate 'size' (optional, non-empty string)
    if (size && (typeof size !== "string" || size.trim().length === 0)) {
      return NextResponse.json(
        { error: "Invalid 'size'. Must be a non-empty string." },
        { status: 400 }
      );
    }

    // 8. Validate 'location' (optional, non-empty string)
    if (location && (typeof location !== "string" || location.trim().length === 0)) {
      return NextResponse.json(
        { error: "Invalid 'location'. Must be a non-empty string." },
        { status: 400 }
      );
    }

    // 9. Validate 'qtyTotal' (optional, non-negative integer, defaults to 0)
    if (qtyTotal !== undefined && (!Number.isInteger(qtyTotal) || qtyTotal < 0)) {
      return NextResponse.json(
        { error: "Invalid 'qtyTotal'. Must be a non-negative integer." },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();

    // === Create record ===
    const newDishware = await prisma.dishware.create({
      data: {
        name: trimmedName,
        description: description?.trim() || null,
        primaryImageUrl: primaryImageUrl || null,
        imageUrls: imageUrls || [],
        category: category?.trim() || null,
        material: material?.trim() || null,
        size: size?.trim() || null,
        location: location?.trim() || null,
        qtyTotal: qtyTotal ?? 0, // defaults to 0 if not provided
      },
    });

    return NextResponse.json(newDishware, { status: 200 });
    } catch (error: Error | unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error creating dishware:", error);
    console.error("Error message:", errorMessage);
    return NextResponse.json(
      { error: "Failed to create dishware.", details: errorMessage }, // Add details
      { status: 500 }
    );
  }
}