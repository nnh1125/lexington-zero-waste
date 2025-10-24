import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = params.id;

    if (!userId) {
      return NextResponse.json(
        { "error":"VALIDATION_ERROR",
          "details": "Missing ID" },
        { status: 422 });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        { "error":"NOT_FOUND" },
        { status: 404 });
    }

    console.log(user);
    return NextResponse.json({ items: user }, { status: 200 });
  }
  catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }

}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {

    const { id } = params;
    const body = await req.json();
    const { role } = body;
    
    if (role && role != "admin") {
      return NextResponse.json(
        { error: 'Insufficient role' },
        { status: 403 }
      );
    } else {
      const newUser = await prisma.user.update({
        where: { id: id },
        data: body,
      });

      if (!newUser) {
        return NextResponse.json(
          { "error":"invalid" },
          { status: 422 });
      }

      return NextResponse.json(newUser, { status: 200 });
    }
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
}