import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; 
import { prisma } from '@/lib/prisma';
import { activeDishwareWhere } from '@/lib/dishware';
import { getSupabaseClient } from '@/lib/supabase-storage';

// Type for route parameters
interface RouteParams {
  params: Promise<{ id: string }>;
}

// Helper function to validate admin access
async function validateAdminAccess() {
  try {
    const authResult = await auth();
    
    if (!authResult.userId) {
      return { authorized: false, response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
    }
    
    // Type assertion for role access - adjust based on your Clerk setup
    const userRole = ((authResult.sessionClaims as Record<string, Record<string, unknown>>)?.metadata as Record<string, unknown>)?.role || ((authResult.sessionClaims as Record<string, Record<string, unknown>>)?.publicMetadata as Record<string, unknown>)?.role;
    
    if (userRole !== 'admin') {
      return { authorized: false, response: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }) };
    }
    
    return { authorized: true };
  } catch {
    return { authorized: false, response: NextResponse.json({ error: 'Authentication failed.' }, { status: 401 }) };
  }
}

// Helper function to extract the Storage file path from the public URL
const getFilePathFromUrl = (url: string): string | null => {
  try {
    const urlObject = new URL(url);
    const parts = urlObject.pathname.split('/');
    const bucketNameIndex = parts.indexOf('dishware-images');
    if (bucketNameIndex !== -1 && parts.length > bucketNameIndex + 1) {
      return parts.slice(bucketNameIndex + 1).join('/');
    }
    return null;
  } catch (e) {
    console.error('Failed to parse URL for file path:', url, e);
    return null;
  }
};

// Helper to validate file type
function isValidImageType(fileType: string): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  return allowedTypes.includes(fileType);
}

// Helper to sanitize filename
function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-z0-9.-]/gi, '_').toLowerCase();
}


/**
 * POST /api/dishware/[id]/images
 * Uploads one or more images for a dishware item.
 * Query params: setPrimary=true (optional) - sets first uploaded image as primary
 * Body: FormData with 'images' field containing one or more files
 * 
 * Responses:
 * 200: Updated dishware record
 * 400: No files uploaded / Invalid file type
 * 401: Not authenticated
 * 403: Not admin
 * 404: Dishware not found
 * 500: Server error
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  // Validate admin access
  const accessCheck = await validateAdminAccess();
  if (!accessCheck.authorized) {
    return accessCheck.response;
  }

  const { id: dishwareId } = await params;

  try {
    // Check if dishware exists
    const dishware = await prisma.dishware.findFirst({
      where: { id: dishwareId, ...activeDishwareWhere },
      select: { imageUrls: true, primaryImageUrl: true },
    });
    
    if (!dishware) {
      return NextResponse.json({ error: 'Dishware item not found.' }, { status: 404 });
    }

    // Parse form data
    const formData = await req.formData();
    const files = formData.getAll('images');
    
    if (files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded.' }, { status: 400 });
    }

    // Validate and upload files
    const newImageUrls: string[] = [];
    const maxFileSize = 5 * 1024 * 1024; // 5MB

    for (const file of files) {
      if (!(file instanceof File)) {
        continue;
      }

      // Validate file type
      if (!isValidImageType(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.type}. Only JPEG, PNG, WebP, and GIF are allowed.` },
          { status: 400 }
        );
      }

      // Validate file size
      if (file.size > maxFileSize) {
        return NextResponse.json(
          { error: `File ${file.name} exceeds maximum size of 5MB.` },
          { status: 400 }
        );
      }

      // Prepare file for upload
      const fileBuffer = await file.arrayBuffer();
      const sanitizedFileName = sanitizeFilename(file.name);
      const filePath = `${dishwareId}/${Date.now()}-${sanitizedFileName}`;
      
      // Upload to Supabase
      const { error: uploadError } = await getSupabaseClient().storage
        .from('dishware-images')
        .upload(filePath, Buffer.from(fileBuffer), { 
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        throw new Error(`Failed to upload ${file.name}: ${uploadError.message}`);
      }

      // Get public URL
      const { data } = getSupabaseClient().storage
        .from('dishware-images')
        .getPublicUrl(filePath);

      newImageUrls.push(data.publicUrl);
    }

    if (newImageUrls.length === 0) {
      return NextResponse.json({ error: 'No valid images were uploaded.' }, { status: 400 });
    }

    // Update database
    const existingImageUrls = dishware.imageUrls || [];
    const updatedImageUrls = [...existingImageUrls, ...newImageUrls];
    
    // Check if we should set a new primary image
    const setPrimary = req.nextUrl.searchParams.get('setPrimary') === 'true';
    let updatedPrimaryUrl = dishware.primaryImageUrl;
    
    if (setPrimary || !updatedPrimaryUrl) {
      updatedPrimaryUrl = newImageUrls[0];
    }
    
    const updatedDishware = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: updatedPrimaryUrl,
        imageUrls: updatedImageUrls,
      },
    });

    return NextResponse.json(updatedDishware, { status: 200 });

  } catch (error: unknown) {
    console.error('Image upload failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Image upload failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}

// ---

/**
 * DELETE /api/dishware/[id]/images
 * Deletes one or more images from a dishware item.
 * Body: { imageUrls: string[] } - array of image URLs to delete
 * 
 * Responses:
 * 200: Updated dishware record
 * 400: Missing imageUrls
 * 401: Not authenticated
 * 403: Not admin
 * 404: Dishware not found
 * 500: Server error
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  // Validate admin access
  const accessCheck = await validateAdminAccess();
  if (!accessCheck.authorized) {
    return accessCheck.response;
  }

  const { id: dishwareId } = await params;

  try {
    // Parse request body
    const body = await req.json();
    const { imageUrls: urlsToDelete } = body as { imageUrls?: string[] };

    if (!urlsToDelete || !Array.isArray(urlsToDelete) || urlsToDelete.length === 0) {
      return NextResponse.json(
        { error: 'Missing or invalid "imageUrls" array in request body.' },
        { status: 400 }
      );
    }

    // Fetch current dishware
    const dishware = await prisma.dishware.findFirst({
      where: { id: dishwareId, ...activeDishwareWhere },
      select: { imageUrls: true, primaryImageUrl: true },
    });

    if (!dishware) {
      return NextResponse.json({ error: 'Dishware item not found.' }, { status: 404 });
    }

    const existingUrls = dishware.imageUrls || [];
    const currentPrimaryUrl = dishware.primaryImageUrl;
    
    // Filter out URLs to delete and collect file paths
    const filePathsToDelete: string[] = [];
    const remainingUrls = existingUrls.filter(url => {
      const shouldDelete = urlsToDelete.includes(url);
      if (shouldDelete) {
        const filePath = getFilePathFromUrl(url);
        if (filePath) {
          filePathsToDelete.push(filePath);
        }
      }
      return !shouldDelete;
    });

    // Determine new primary image
    let newPrimaryUrl: string | null = currentPrimaryUrl;
    if (currentPrimaryUrl && urlsToDelete.includes(currentPrimaryUrl)) {
      // Primary image was deleted, set to first remaining or null
      newPrimaryUrl = remainingUrls.length > 0 ? remainingUrls[0] : null;
    }

    // Delete from Supabase storage
    if (filePathsToDelete.length > 0) {
      const { error: deleteError } = await getSupabaseClient().storage
        .from('dishware-images')
        .remove(filePathsToDelete);

      if (deleteError) {
        console.warn('Storage deletion warning:', deleteError.message);
        // Continue with database update even if storage deletion fails
      }
    }

    // Update database
    const updatedDishware = await prisma.dishware.update({
      where: { id: dishwareId },
      data: {
        primaryImageUrl: newPrimaryUrl,
        imageUrls: remainingUrls,
      },
    });

    return NextResponse.json(updatedDishware, { status: 200 });

  } catch (error: unknown) {
    console.error('Image deletion failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Image deletion failed: ${errorMessage}` },
      { status: 500 }
    );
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