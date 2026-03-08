import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";
import DashboardRedirect from "./DashboardRedirect";

export default async function DashboardPage() {
  const user = await currentUser();

  // Not logged in → go to sign-in page
  if (!user) {
    redirect("/sign-in");
  }

  // Pull data from Clerk
  const roleFromClerk = user.publicMetadata.role as
    | "admin"
    | "borrower"
    | undefined;

  // If Clerk has no role, check DB (e.g. admin was set in DB but not synced to Clerk)
  let role = roleFromClerk;
  if (role === undefined) {
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
      select: { role: true },
    });
    if (dbUser?.role) {
      role = dbUser.role;
      // Sync role to Clerk so future logins work without DB lookup
      const clerk = await clerkClient();
      clerk.users.updateUserMetadata(user.id, { publicMetadata: { role } }).catch((err) => console.error("Failed to sync role to Clerk:", err));
    }
  }

  role = role ?? "borrower"; // default if missing everywhere

  // Determine target URL based on role
  const targetUrl = role === "admin" ? "/admin" : "/user";

  // Upsert into DB asynchronously (don't await - let it happen in background)
  prisma.user.upsert({
    where: { clerkId: user.id },
    update: {
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? ((`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()) || "User"),
      role: role,
    },
    create: {
      clerkId: user.id,
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? ((`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()) || "User"),
      role: role,
    },
  }).catch(err => console.error("Error upserting user:", err));
  
  // Use client-side redirect component for immediate redirect
  return <DashboardRedirect targetUrl={targetUrl} />;
}
