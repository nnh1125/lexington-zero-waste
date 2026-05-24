import { prisma } from "@/lib/prisma";
import { activeDishwareWhere, isActiveDishware } from "@/lib/dishware";
import { NextRequest, NextResponse } from "next/server";
import { BorrowStatus, DishwareStatus } from "@/generated/prisma";

// Helper to check if an id is a valid non-empty string
function isValidId(id: string) {
  return typeof id === "string" && id.trim().length > 0;
}

// Helper to check the image URL
function isValidUrl(url: string) {
  return typeof url === "string" && /^https?:\/\/.+/i.test(url);
}

/**
 * GET /api/dishware/:id
 * Returns a single dishware item by ID.
 * Params: id (UUID)
 * 
 * Responses:
 * 200: full dishware record
 * 404: { error: "NOT_FOUND" }
 * 422: { error: "VALIDATION_ERROR", details: { id: "Invalid ID" } }
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // === Validate id ===
  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", details: { id: "Invalid UUID format" } },
      { status: 422 }
    );
  }

  try {
    const dishware = await prisma.dishware.findFirst({
      where: { id, ...activeDishwareWhere },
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

    if (!dishware) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const qtyBorrowed = dishware.borrowItems.reduce(
      (sum, item) => sum + item.qtyRequested,
      0
    );
    const { borrowItems, ...rest } = dishware;

    return NextResponse.json({ ...rest, qtyBorrowed }, { status: 200 });
  } catch (error) {
    console.error("Error fetching dishware by id:", error);
    return NextResponse.json(
      { error: "Failed to fetch dishware." },
      { status: 500 }
    );
  }
}


/**
 * PATCH /api/dishware/:id
 * Partial update for dishware.
 * Body: { name?, description?, primaryImageUrl?, imageUrls?, category?, material?, size?, location?, qtyTotal? }
 * 
 * Errors:
 * 404: not found
 * 422: validation error
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // === Validate id ===
  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", details: { id: "Invalid ID" } },
      { status: 422 }
    );
  }

  try {
    const body = await req.json();
    const { name, description, primaryImageUrl, imageUrls, category, material, size, location, qtyTotal, unit } = body;

    // === Validation ===
    const updates: Record<string, unknown> = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length === 0 ||
        name.trim().length > 120
      ) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { name: "Must be 1–120 chars" } },
          { status: 422 }
        );
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 2000) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { description: "Must be ≤2000 chars" } },
          { status: 422 }
        );
      }
      updates.description = description.trim();
    }

    if (primaryImageUrl !== undefined) {
      if (primaryImageUrl !== null && !isValidUrl(primaryImageUrl)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { primaryImageUrl: "Invalid URL" } },
          { status: 422 }
        );
      }
      updates.primaryImageUrl = primaryImageUrl;
    }

    if (imageUrls !== undefined) {
      if (!Array.isArray(imageUrls)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { imageUrls: "Must be an array of URLs" } },
          { status: 422 }
        );
      }
      const allValid = imageUrls.every((url) => isValidUrl(url));
      if (!allValid) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { imageUrls: "Contains invalid URLs" } },
          { status: 422 }
        );
      }
      updates.imageUrls = imageUrls;
    }

    if (category !== undefined) {
      if (category !== null && (typeof category !== "string" || category.trim().length === 0)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { category: "Must be a non-empty string or null" } },
          { status: 422 }
        );
      }
      updates.category = category?.trim() ?? null;
    }

    if (material !== undefined) {
      if (material !== null && (typeof material !== "string" || material.trim().length === 0)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { material: "Must be a non-empty string or null" } },
          { status: 422 }
        );
      }
      updates.material = material?.trim() ?? null;
    }

    if (size !== undefined) {
      if (size !== null && (typeof size !== "string" || size.trim().length === 0)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { size: "Must be a non-empty string or null" } },
          { status: 422 }
        );
      }
      updates.size = size?.trim() ?? null;
    }

    if (location !== undefined) {
      if (location !== null && (typeof location !== "string" || location.trim().length === 0)) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { location: "Must be a non-empty string or null" } },
          { status: 422 }
        );
      }
      updates.location = location?.trim() ?? null;
    }

    if (qtyTotal !== undefined) {
      if (!Number.isInteger(qtyTotal) || qtyTotal < 0) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { qtyTotal: "Must be a non-negative integer" } },
          { status: 422 }
        );
      }
      updates.qtyTotal = qtyTotal;
    }

    if (unit !== undefined) {
      if (!Number.isInteger(unit) || unit < 1) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", details: { unit: "Must be a positive integer" } },
          { status: 422 }
        );
      }
      updates.unit = unit;
    }

    // === Check if dishware exists ===
    const existing = await prisma.dishware.findFirst({
      where: { id, ...activeDishwareWhere },
    });
    if (!existing) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    // === Update record (no duplicate name check) ===
    const updated = await prisma.dishware.update({
      where: { id },
      data: updates,
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error updating dishware:", error);
    return NextResponse.json(
      { error: "Failed to update dishware." },
      { status: 500 }
    );
  }
}


/**
 * DELETE /api/dishware/:id
 * Soft-deletes a dishware item by ID (sets status to deleted).
 * Params: id (UUID)
 * 
 * Responses:
 * 204: successfully deleted
 * 404: { error: "NOT_FOUND" }
 * 409: open borrows still reference this item
 * 422: { error: "VALIDATION_ERROR", details: { id: "Invalid ID" } }
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // === Validate id ===
  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", details: { id: "Invalid ID" } },
      { status: 422 }
    );
  }

  try {
    const existing = await prisma.dishware.findUnique({ where: { id } });

    if (!existing || !isActiveDishware(existing.status)) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const openBorrow = await prisma.borrowItem.findFirst({
      where: {
        dishwareId: id,
        borrow: {
          status: {
            in: [BorrowStatus.approved, BorrowStatus.active, BorrowStatus.returned],
          },
        },
      },
      select: { id: true },
    });

    if (openBorrow) {
      return NextResponse.json(
        {
          error:
            "Cannot delete this item while it has open borrows (reserved, checked out, or awaiting return confirmation).",
        },
        { status: 409 }
      );
    }

    await prisma.dishware.update({
      where: { id },
      data: { status: DishwareStatus.deleted },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting dishware:", error);
    return NextResponse.json(
      { error: "Failed to delete dishware." },
      { status: 500 }
    );
  }
}
