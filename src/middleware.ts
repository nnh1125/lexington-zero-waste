import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Define which routes are publicly accessible and do not require authentication.
// NOTE: We keep the main dishware API public for *testing* as requested.
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)', 
  '/sign-up(.*)',
  '/api/dishware(.*)', // Make dishware API public for testing as requested
  '/api/borrows(.*)',

  '/dashboard',
  '/api/dishware(.*)' // Make dishware API public for testing as requested
])

export default clerkMiddleware(async (auth, req) => {
  // If the request is NOT to a public route, protect it (requires a signed-in user).
  if (!isPublicRoute(req)) {
    // The auth.protect() method enforces authentication for all non-public routes.
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skips Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always runs for API routes
    '/(api|trpc)(.*)',
  ],
}