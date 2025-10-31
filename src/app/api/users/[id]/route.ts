import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/*
GET /api/users/:id
Params: id: string (uuid)
Response:
200: a json user object
404: { "error":"NOT_FOUND" }
422 (bad id shape): { "error":"VALIDATION_ERROR", "details":{...} }
*/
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

/*
PATCH /api/users/:id
Body (all optional): { name, phone, city, role? }
If role present, check if admin
Response
200: returns updated record
200 updated user; 404 unknown; 403 insufficient role; 422 invalid.
*/
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }>}) {
  try {

    const { id } = await params;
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