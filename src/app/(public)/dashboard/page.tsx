import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

  const role = roleFromClerk ?? "borrower"; // default if missing

  // Upsert into your DB so we always have a User row
  await prisma.user.upsert({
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
  });

  // Redirect based on role
  if (role === "admin") {
    redirect("/admin");
  } else {
    redirect("/user");
  }
}
