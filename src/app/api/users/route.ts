import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PrismaClient } from '../../../generated/prisma';

const client = new PrismaClient();

// export async function GET(req: NextRequest) {
//   const { searchParams } = new URL(req.url);
//   const name = searchParams.get('name');
//   return NextResponse.json({ message: `Hello, ${name}!` }, { status: 200 });
// }

export async function getAllUsers(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      client.user.findMany({
        skip,
        take: limit,
      }),
      client.user.count(),
    ]);

    console.log(users);
    return NextResponse.json({ items: users, page, limit, total }, { status: 200 });
  }
  catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 400 });
  }

}

export async function insertNewUser(req: NextRequest) {
  try {
    const body = await req.json();
    const { clerkId, email, name, phone, city, role } = body;

    if (!clerkId || !email) {
      return NextResponse.json(
        { error: 'Missing clerkId or email' },
        { status: 400 }
      );
    }

    const newUser = await client.user.create({
      data: { clerkId, email, name, phone, city, role },
    });

    return NextResponse.json(newUser, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 400 });
  }
}

// router.get('/api/users', getAllUsers());

// const res = fetch(`/api/users?page=1,limit=10`);
// const data = NextResponse.json();