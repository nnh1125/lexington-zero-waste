import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";

// GET /api/users
// Params: optional
// Response: an array of json objects
// 200: { items:[User], page, limit, total }
// 400, 401,... for errors
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let page = parseInt(searchParams.get('page') || '1', 10);
    page = (page < 1) ? 1 : page;
    let limit = parseInt(searchParams.get('limit') || '10', 10);
    limit = (limit < 1) ? 10 : limit;

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
      }),
      prisma.user.count(),
    ]);

    if (!users) {
      return NextResponse.json({ error: 'No users found' }, { status: 404 });
    }

    console.log(users);
    return NextResponse.json({ items: users, page, limit, total }, { status: 200 });
  }
  catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }

}

// POST /api/users accepts { clerkId, email, name?, phone?, city?, role? }
// Body:
// { clerkId, email, name, phone?, city?, role? }
// the one with "?" is optional
// Response:
// 200: returns created row
// 400,... error codes
export async function POST(req: NextRequest) {
  console.log("POST log");
  try {
    const body = await req.json();
    const {
      clerkId,
      email,
      name,
      phone,
      city,
      state,
      zipCode,
      orgs,
      role,
    } = body;

    if (!clerkId || !email || !name) {
      return NextResponse.json(
        { error: "Missing clerkId, email, or name" },
        { status: 400 }
      );
    }

    // 1) Update role in Clerk publicMetadata (if provided)
    //    e.g. role: "admin" | "borrower"
    if (role) {
      const clerk = await clerkClient();
      await clerk.users.updateUserMetadata(clerkId, {
        publicMetadata: {
          role,
        },
      });
    }

    // 2) Create or update user in our own DB
    const newUser = await prisma.user.upsert({
      where: { clerkId },
      update: {
        email,
        name,
        phone,
        state,
        city,
        zipCode,
        orgs: typeof orgs === 'string' ? (orgs ? [orgs] : []) : (orgs || []),
        role,
      },
      create: {
        clerkId,
        email,
        name,
        phone,
        state,
        city,
        zipCode,
        orgs: typeof orgs === 'string' ? (orgs ? [orgs] : []) : (orgs || []),
        role,
      },
    });

    return NextResponse.json(newUser, { status: 200 });
  } catch (err) {
    console.error("Error in POST /api/users:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
