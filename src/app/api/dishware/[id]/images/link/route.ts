import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; 
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PUT /api/dishware/{dishwareId}/images/link
 * Links existing image URLs to a dishware record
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
    console.log('User role:', userRole);
    console.log('Session claims:', authResult.sessionClaims);
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions. Admin role required.' }, 
        { status: 403 }
      );
    }
  } catch (_error: unknown) {
    console.error('Auth error:', _error);
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. PARSE REQUEST BODY
  const { imageUrls, setPrimary } = await req.json() as { 
    imageUrls: string[]; 
    setPrimary?: boolean 
  };

  if (!imageUrls || imageUrls.length === 0) {
    return NextResponse.json({ error: 'No image URLs provided.' }, { status: 400 });
  }

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const currentDishware = await prisma.dishware.findUnique({
      where: { id: dishwareId },
      select: { imageUrls: true, primaryImageUrl: true },
    });
    
    if (!currentDishware) {
      return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
    }

    // 4. PREPARE DB UPDATE
    const existingImageUrls = currentDishware.imageUrls || [];
    const updatedImageUrls = [...existingImageUrls, ...imageUrls];
    let updatedPrimaryUrl = currentDishware.primaryImageUrl;

    // Set the first new URL as primary if requested or if no primary exists
    if (setPrimary || !updatedPrimaryUrl) {
      updatedPrimaryUrl = imageUrls[0];
    }
    
    // 5. UPDATE DISHWARE DATABASE RECORD
    const updatedRecord = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: updatedPrimaryUrl,
        imageUrls: updatedImageUrls,
      },
    });

    // 6. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord, { status: 200 });
  } catch (error: Error | unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Image linking failed:', errorMessage);
    return NextResponse.json({ error: `Server error: ${errorMessage}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';