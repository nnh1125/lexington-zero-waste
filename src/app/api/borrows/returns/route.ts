import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { error: "Use /api/borrows/[borrowId]/returns to process a return" },
    { status: 404 }
  );
}
