import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import UserNav from "@/components/UserNav";
import { currentUser } from "@clerk/nextjs/server";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const userName = user?.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : (user?.firstName || user?.username || "User");
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.username?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        homeHref="/user"
        rightContent={
          <div className="shrink-0">
            <UserMenu userName={userName} initials={initials} />
          </div>
        }
        bottomContent={<UserNav />}
      />
      <div className="relative z-0 space-y-4 overflow-x-hidden">{children}</div>
    </div>
  );
}