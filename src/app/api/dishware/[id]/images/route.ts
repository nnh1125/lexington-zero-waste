// --- Imports ---
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; // Clerk authentication utilities
// NOTE: Multer is listed but the file handlers use req.formData() for better Next.js compatibility
import { uploadMiddleware } from '@/middleware/multer-upload'; 
import supabase from '@/lib/supabase-storage'; // Assuming path to your Supabase client
import { promisify } from 'util';
import { Dishware } from '@/types/db'; // Example type for your dishware data

// Helper to wrap Multer for Next.js Route Handlers (Kept for completeness)
const runMiddleware = promisify(uploadMiddleware);

// Helper function to extract the Storage file path from the public URL
// Public URL format: [SUPABASE_URL]/storage/v1/object/public/dishware-images/[FILE_PATH]
const getFilePathFromUrl = (url: string): string | null => {
  try {
    const urlObject = new URL(url);
    const parts = urlObject.pathname.split('/');
    // We look for the bucket name to start the file path extraction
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


// POST handler for uploading images
export async function POST(req: NextRequest, { params }: { params: { dishwareId: string } }) {
  const { dishwareId } = params;

  // 1. ADMIN PROTECTION
  try {
    auth().protect(); 
  } catch (error) {
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. FILE HANDLING (Using req.formData() for Next.js compatibility)
  const formData = await req.formData();
  // Get all files under the field name 'images'
  const fileArray = formData.getAll('images') as File[];
  
  if (fileArray.length === 0) {
    return NextResponse.json({ error: 'No files uploaded.' }, { status: 400 });
  }

  const newImageUrls: string[] = [];
  const setPrimary = formData.get('setPrimary') === 'true';

  try {
    // 3. SUPABASE UPLOAD LOGIC
    for (const file of fileArray) {
      const fileBuffer = await file.arrayBuffer();
      const filePath = `${dishwareId}/${Date.now()}-${file.name}`;
      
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
    
    // 4. UPDATE DISHWARE DATABASE RECORD
    const { data: currentDishware } = await supabase
        .from('dishware')
        .select('imageUrls, primaryImageUrl')
        .eq('id', dishwareId)
        .single() as { data: Dishware | null };

    const updatedImageUrls = [...(currentDishware?.imageUrls || []), ...newImageUrls];
    let updatedPrimaryUrl = currentDishware?.primaryImageUrl;

    if (setPrimary || !updatedPrimaryUrl) {
        updatedPrimaryUrl = newImageUrls[0];
    }
    
    const { data: updatedRecord, error: updateError } = await supabase
      .from('dishware')
      .update({
        primaryImageUrl: updatedPrimaryUrl,
        imageUrls: updatedImageUrls,
      })
      .eq('id', dishwareId)
      .select()
      .single();

    if (updateError) throw new Error(updateError.message);


    // 5. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord);
  } catch (error: any) {
    console.error('Image upload failed:', error.message);
    return NextResponse.json({ error: `Image processing error: ${error.message}` }, { status: 500 });
  }
}


// DELETE handler for removing one or more images
export async function DELETE(req: NextRequest, { params }: { params: { dishwareId: string } }) {
  const { dishwareId } = params;
  
  // 1. ADMIN PROTECTION
  try {
    auth().protect(); 
  } catch (error) {
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. PARSE REQUEST BODY
  // Request body is expected to be { "imageUrls": ["url1", "url2"] }
  const { imageUrls: urlsToDelete } = await req.json() as { imageUrls: string[] };

  if (!urlsToDelete || urlsToDelete.length === 0) {
    return NextResponse.json({ error: 'Missing "imageUrls" array in request body.' }, { status: 400 });
  }

  const filePathsToDelete: string[] = [];

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const { data: currentDishware, error: fetchError } = await supabase
        .from('dishware')
        .select('imageUrls, primaryImageUrl')
        .eq('id', dishwareId)
        .single() as { data: Dishware | null, error: any };

    if (fetchError) {
        if (fetchError.code === 'PGRST116') {
            return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
        }
        throw new Error(fetchError.message);
    }
    
    const existingUrls: string[] = currentDishware?.imageUrls || [];
    const currentPrimaryUrl: string | null = currentDishware?.primaryImageUrl || null;
    
    // 4. PREPARE STORAGE PATHS & FILTER DATABASE ARRAY
    
    // Filter the existing URLs to get the new, non-deleted array
    const urlsToKeep = existingUrls.filter(url => {
        const shouldDelete = urlsToDelete.includes(url);
        if (shouldDelete) {
            // If the URL is in the delete list, extract its file path for storage deletion
            const filePath = getFilePathFromUrl(url);
            if (filePath) {
                filePathsToDelete.push(filePath);
            }
        }
        return !shouldDelete; // Keep URLs not in the delete list
    });

    // 5. DETERMINE NEW PRIMARY IMAGE
    let newPrimaryUrl: string | null = currentPrimaryUrl;

    if (currentPrimaryUrl && urlsToDelete.includes(currentPrimaryUrl)) {
        // If the primary image was deleted, select a new one or set to null
        newPrimaryUrl = urlsToKeep.length > 0 ? urlsToKeep[0] : null;
    }
    
    // 6. DELETE FROM SUPABASE STORAGE
    if (filePathsToDelete.length > 0) {
        const { error: deleteStorageError } = await supabase.storage
            .from('dishware-images')
            .remove(filePathsToDelete);

        if (deleteStorageError) {
            console.warn('Partial storage deletion failure (check RLS):', deleteStorageError.message);
            // It is important to update the database even if storage removal fails temporarily.
        }
    }
    
    // 7. UPDATE DISHWARE DATABASE RECORD
    const { data: updatedRecord, error: updateError } = await supabase
      .from('dishware')
      .update({
        primaryImageUrl: newPrimaryUrl,
        imageUrls: urlsToKeep,
      })
      .eq('id', dishwareId)
      .select()
      .single();

    if (updateError) throw new Error(updateError.message);

    // 8. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord);

  } catch (error: any) {
    console.error('Image deletion failed:', error.message);
    return NextResponse.json({ error: `Server error: ${error.message}` }, { status: 500 });
  }
}


// Disable Next.js Body Parser for files/FormData handling
// This is necessary because we are handling the body parsing manually with req.formData()
export const config = {
  api: {
    bodyParser: false,
  },
};