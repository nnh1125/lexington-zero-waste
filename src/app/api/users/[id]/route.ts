import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/*
GET /api/users/:id
Params: id: string (uuid)
Response:
200: a json user object
404: { "error":"NOT_FOUND" }
422 (bad id shape): { "error":"VALIDATION_ERROR", "details":{...} }
500: other errors
*/
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { "error":"VALIDATION_ERROR",
          "details": "Bad ID shape" },
        { status: 422 });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        { "error":"NOT_FOUND",
          "details":"No user found with that ID"
         },
        { status: 404 });
    }

    console.log(user);
    return NextResponse.json({ user }, { status: 200 });
  }
  catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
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
    
    /*
    "We gonna use clerk auth to check for this one! Right now we gonna just keep
    it this way since we haven't had the frontend for this yet but the correct
    way is to get the user id from clerk then query to our database and check
    for the role of that user." - Ha
    */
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

      return NextResponse.json(newUser, { status: 200 });
    }
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
}