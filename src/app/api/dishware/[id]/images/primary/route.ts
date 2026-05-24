import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { activeDishwareWhere } from '@/lib/dishware';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PUT /api/dishware/{dishwareId}/images/primary
 * Sets an existing image URL as the primary image for a dishware item
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { id: dishwareId } = await params;

  // 1. ADMIN PROTECTION
  try {
    const authResult = await auth();
    
    if (!authResult.userId) {
      return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
    }
    
    const userRole = ((authResult.sessionClaims as Record<string, Record<string, unknown>>)?.metadata as Record<string, unknown>)?.role || ((authResult.sessionClaims as Record<string, Record<string, unknown>>)?.publicMetadata as Record<string, unknown>)?.role;
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions. Admin role required.' }, 
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. PARSE REQUEST BODY
  const { imageUrl } = await req.json();

  if (!imageUrl || typeof imageUrl !== 'string') {
    return NextResponse.json({ error: 'Missing or invalid "imageUrl" in request body.' }, { status: 400 });
  }

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const currentDishware = await prisma.dishware.findFirst({
      where: { id: dishwareId, ...activeDishwareWhere },
      select: { imageUrls: true },
    });

    if (!currentDishware) {
      return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
    }

    // 4. VALIDATE URL EXISTENCE
    const existingUrls: string[] = currentDishware.imageUrls || [];
    
    if (!existingUrls.includes(imageUrl)) {
      return NextResponse.json({ 
        error: 'The provided imageUrl is not associated with this dishware item.',
        availableUrls: existingUrls
      }, { status: 400 });
    }

    // 5. OPTIONALLY REORDER IMAGES (put primary first)
    const filteredUrls = existingUrls.filter(url => url !== imageUrl);
    const updatedImageUrls = [imageUrl, ...filteredUrls];

    // 6. UPDATE DISHWARE RECORD
    const updatedRecord = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: imageUrl,
        imageUrls: updatedImageUrls,
      },
    });

    // 7. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord, { status: 200 });

  } catch (error: Error | unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Set primary image failed:', errorMessage);
    return NextResponse.json({ error: `Server error: ${errorMessage}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';