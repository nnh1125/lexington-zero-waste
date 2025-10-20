import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
      }),
      prisma.user.count(),
    ]);

    console.log(users);
    return NextResponse.json({ items: users, page, limit, total }, { status: 200 });
  }
  catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 400 });
  }

}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clerkId, email, name, phone, city, role } = body;

    if (!clerkId || !email) {
      return NextResponse.json(
        { error: 'Missing clerkId or email' },
        { status: 400 }
      );
    }

    const newUser = await prisma.user.create({
      data: { clerkId, email, name, phone, city, role },
    });

    return NextResponse.json(newUser, { status: 200 });
  } catch (err) {
    console.error("POST /api/users error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}