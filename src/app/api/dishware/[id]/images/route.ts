import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; 
import { prisma } from '@/lib/prisma'; // Use Prisma for database access
import supabase from '@/lib/supabase-storage'; // Supabase Storage is still needed for file operations

// Type for route parameters
interface RouteParams {
  params: { id: string };
}

// Helper function to extract the Storage file path from the public URL
// Public URL format: [SUPABASE_URL]/storage/v1/object/public/dishware-images/[FILE_PATH]
const getFilePathFromUrl = (url: string): string | null => {
  try {
    const urlObject = new URL(url);
    const parts = urlObject.pathname.split('/');
    // Look for the bucket name
    const bucketNameIndex = parts.indexOf('dishware-images');
    if (bucketNameIndex !== -1 && parts.length > bucketNameIndex + 1) {
        // Return the path relative to the bucket (e.g., dishwareId/timestamp-filename.jpg)
        return parts.slice(bucketNameIndex + 1).join('/');
    }
    return null;
  } catch (e) {
    console.error('Failed to parse URL for file path:', url, e);
    return null;
  }
};


/**
 * POST /api/dishware/{dishwareId}/images
 * Uploads one or more images, links them to the dishware record, and optionally sets one as primary.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  const { id: dishwareId } = await params;

  // 1. ADMIN PROTECTION: Check for authenticated user AND 'admin' role
  try {
    const authResult = await auth();
    
    if (!authResult.userId) {
      return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
    }
    
    const userRole = authResult.sessionClaims?.metadata?.role || authResult.sessionClaims?.publicMetadata?.role;
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions. Admin role required.' }, 
        { status: 403 }
      );
    }
  } catch (error) {
    // Catches missing or expired token
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. FILE HANDLING (Using req.formData() for Next.js compatibility)
  const formData = await req.formData();
  // We expect files under the field name 'images'
  const fileArray = formData.getAll('images') as File[];
  
  if (fileArray.length === 0) {
    return NextResponse.json({ error: 'No files uploaded.' }, { status: 400 });
  }

  const newImageUrls: string[] = [];
  // Check optional query param ?setPrimary=true
  const setPrimary = req.nextUrl.searchParams.get('setPrimary') === 'true';

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const currentDishware = await prisma.dishware.findUnique({
        where: { id: dishwareId },
        select: { imageUrls: true, primaryImageUrl: true },
    });
    
    if (!currentDishware) {
        return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
    }

    // 4. SUPABASE UPLOAD LOGIC
    for (const file of fileArray) {
      const fileBuffer = await file.arrayBuffer();
      // Simple sanitization for file name
      const sanitizedFileName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase(); 
      const filePath = `${dishwareId}/${Date.now()}-${sanitizedFileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('dishware-images') 
        .upload(filePath, Buffer.from(fileBuffer), { 
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) throw new Error(uploadError.message);

      const { data: { publicUrl } } = supabase.storage
        .from('dishware-images')
        .getPublicUrl(filePath);

      newImageUrls.push(publicUrl);
    }
    
    // 5. PREPARE DB UPDATE
    const existingImageUrls = currentDishware.imageUrls || [];
    const updatedImageUrls = [...existingImageUrls, ...newImageUrls];
    let updatedPrimaryUrl = currentDishware.primaryImageUrl;

    // Set the first uploaded image as primary if requested or if no primary exists
    if (setPrimary || !updatedPrimaryUrl) {
        updatedPrimaryUrl = newImageUrls[0];
    }
    
    // 6. UPDATE DISHWARE DATABASE RECORD
    const updatedRecord = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: updatedPrimaryUrl,
        imageUrls: updatedImageUrls,
      },
    });

    // 7. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord, { status: 200 });
  } catch (error: any) {
    console.error('Image upload failed:', error.message);
    return NextResponse.json({ error: `Image processing error: ${error.message}` }, { status: 500 });
  }
}

// ---

/**
 * DELETE /api/dishware/{dishwareId}/images
 * Removes one or more images specified by their URLs.
 * Body: { imageUrls: ["url1", "url2"] }
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { id: dishwareId } = await params;
  
  // 1. ADMIN PROTECTION: Check for authenticated user AND 'admin' role
  try {
    const authResult = await auth();
    
    if (!authResult.userId) {
      return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
    }
    
    const userRole = authResult.sessionClaims?.metadata?.role || authResult.sessionClaims?.publicMetadata?.role;
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions. Admin role required.' }, 
        { status: 403 }
      );
    }
  } catch (error) {
    // Catches missing or expired token
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. PARSE REQUEST BODY
  const { imageUrls: urlsToDelete } = await req.json() as { imageUrls: string[] };

  if (!urlsToDelete || urlsToDelete.length === 0) {
    return NextResponse.json({ error: 'Missing "imageUrls" array in request body.' }, { status: 400 });
  }

  const filePathsToDelete: string[] = [];

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const currentDishware = await prisma.dishware.findUnique({
        where: { id: dishwareId },
        select: { imageUrls: true, primaryImageUrl: true },
    });

    if (!currentDishware) {
        return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
    }
    
    const existingUrls: string[] = currentDishware.imageUrls || [];
    const currentPrimaryUrl: string | null = currentDishware.primaryImageUrl;
    
    // 4. PREPARE STORAGE PATHS & FILTER DATABASE ARRAY
    const urlsToKeep = existingUrls.filter(url => {
        const shouldDelete = urlsToDelete.includes(url);
        if (shouldDelete) {
            const filePath = getFilePathFromUrl(url);
            if (filePath) {
                filePathsToDelete.push(filePath);
            }
        }
        return !shouldDelete; 
    });

    // 5. DETERMINE NEW PRIMARY IMAGE
    let newPrimaryUrl: string | null = currentPrimaryUrl;

    if (currentPrimaryUrl && urlsToDelete.includes(currentPrimaryUrl)) {
        // If the primary image was deleted, select the first remaining URL or set to null
        newPrimaryUrl = urlsToKeep.length > 0 ? urlsToKeep[0] : null;
    }
    
    // 6. DELETE FROM SUPABASE STORAGE (Attempt deletion even if it fails, and proceed to update DB)
    if (filePathsToDelete.length > 0) {
        const { error: deleteStorageError } = await supabase.storage
            .from('dishware-images')
            .remove(filePathsToDelete);

        if (deleteStorageError) {
            console.warn('Partial storage deletion failure (check RLS):', deleteStorageError.message);
        }
    }
    
    // 7. UPDATE DISHWARE DATABASE RECORD
    const updatedRecord = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: newPrimaryUrl,
        imageUrls: urlsToKeep,
      },
    });

    // 8. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord, { status: 200 });

  } catch (error: any) {
    console.error('Image deletion failed:', error.message);
    return NextResponse.json({ error: `Server error: ${error.message}` }, { status: 500 });
  }
}

// Disable Next.js Body Parser for files/FormData handling
export const config = {
  api: {
    bodyParser: false,
  },
};

// Next.js static rendering option
export const dynamic = 'force-dynamic';