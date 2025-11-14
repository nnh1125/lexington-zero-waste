// --- Imports ---
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; // Clerk authentication utilities
import supabase from '@/lib/supabase-storage'; // Assuming path to your Supabase client
import { Dishware } from '@/types/db'; // Example type for your dishware data

// PUT handler for setting the primary image
export async function PUT(req: NextRequest, { params }: { params: { dishwareId: string } }) {
  const { dishwareId } = params;

  // 1. ADMIN PROTECTION (REQUIRED FOR INVENTORY MANAGEMENT)
  try {
    // Ensures a user must be signed in for this administrative action.
    auth().protect();
  } catch (error) {
    // If the user is not authenticated, Clerk throws an error.
    return NextResponse.json({ error: 'Authentication required for this operation.' }, { status: 401 });
  }

  // 2. PARSE REQUEST BODY
  const { imageUrl } = await req.json();

  if (!imageUrl || typeof imageUrl !== 'string') {
    return NextResponse.json({ error: 'Missing or invalid "imageUrl" in request body.' }, { status: 400 });
  }

  try {
    // 3. FETCH CURRENT DISHWARE DATA
    const { data: currentDishware, error: fetchError } = await supabase
      .from('dishware')
      .select('imageUrls')
      .eq('id', dishwareId)
      .single() as { data: Dishware | null, error: any };

    if (fetchError) {
      // Handle the case where the dishware item doesn't exist
      if (fetchError.code === 'PGRST116') { // Specific code for no rows found
        return NextResponse.json({ error: `Dishware item with ID ${dishwareId} not found.` }, { status: 404 });
      }
      throw new Error(fetchError.message);
    }
    
    // Safety check: Should not be null if the item was found
    if (!currentDishware || !currentDishware.imageUrls) {
       return NextResponse.json({ error: 'Dishware item is corrupt or has no imageUrls property.' }, { status: 500 });
    }
    
    // 4. VALIDATE URL EXISTENCE
    const existingUrls: string[] = currentDishware.imageUrls;
    if (!existingUrls.includes(imageUrl)) {
      return NextResponse.json({ 
        error: 'The provided imageUrl is not associated with this dishware item.',
        availableUrls: existingUrls
      }, { status: 400 });
    }

    // 5. OPTIONALLY REORDER IMAGES
    // Remove the primary image from its current spot
    const filteredUrls = existingUrls.filter(url => url !== imageUrl);
    
    // Place the new primary image at the beginning of the array
    const updatedImageUrls = [imageUrl, ...filteredUrls];
    
    // 6. UPDATE DISHWARE RECORD
    const { data: updatedRecord, error: updateError } = await supabase
      .from('dishware')
      .update({
        primaryImageUrl: imageUrl, // Set the new primary URL
        imageUrls: updatedImageUrls, // Update the array with the new order
      })
      .eq('id', dishwareId)
      .select()
      .single();

    if (updateError) throw new Error(updateError.message);

    // 7. SUCCESS RESPONSE
    return NextResponse.json(updatedRecord);

  } catch (error: any) {
    console.error('Set Primary Image failed:', error.message);
    return NextResponse.json({ error: `Server error: ${error.message}` }, { status: 500 });
  }
}

// Since this route does not use Multer or multipart/form-data, 
// we do not need to disable the body parser.