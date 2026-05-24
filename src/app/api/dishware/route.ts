import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { activeDishwareWhere } from "@/lib/dishware";
import { BorrowStatus } from "@/generated/prisma";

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
    const idsParam = searchParams.get("ids"); // comma-separated ids

    const where: Record<string, unknown> = { ...activeDishwareWhere };

    if (idsParam) {
      const ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
      if (ids.length > 0) where.id = { in: ids };
    }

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
      include: {
        borrowItems: {
          where: {
            borrow: {
              status: {
                in: [BorrowStatus.active],
              },
            },
          },
          select: { qtyRequested: true },
        },
      },
    });

    const dishwareWithCurrentBorrowedQty = dishware.map((item) => {
      const qtyBorrowed = item.borrowItems.reduce(
        (sum, borrowItem) => sum + borrowItem.qtyRequested,
        0
      );
      const { borrowItems, ...rest } = item;
      return { ...rest, qtyBorrowed };
    });

    // Apply amountAvailable filter in JS based on (Total - Currently Borrowed)
    let filtered = dishwareWithCurrentBorrowedQty;
    if (amountAvailable) {
      const amount = parseInt(amountAvailable, 10);
      filtered = dishwareWithCurrentBorrowedQty.filter(
        (d) => d.qtyTotal - d.qtyBorrowed >= amount
      );
    }

    return NextResponse.json(filtered, { status: 200 });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("Error fetching dishware:", err);
    return NextResponse.json(
      {
        error: "Failed to fetch dishware.",
        ...(process.env.NODE_ENV !== "production" && { details: err.message }),
      },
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
    const { name, description, primaryImageUrl, imageUrls, category, material, size, location, qtyTotal, unit } = body;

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
      return NextResponse.json({ error: "qtyTotal must be a non-negative integer." }, { status: 400 });
    }

    // 10. Validate 'unit' (optional, positive integer, defaults to 1)
    if (unit !== undefined && (!Number.isInteger(unit) || unit < 1)) {
      return NextResponse.json({ error: "unit must be a positive integer (min 1)." }, { status: 400 });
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
        size: size?.trim() || null,
        location: location?.trim() || null,
        qtyTotal: qtyTotal ?? 0,
        unit: unit ?? 1,
        qtyBorrowed: 0, // Explicit default for new items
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