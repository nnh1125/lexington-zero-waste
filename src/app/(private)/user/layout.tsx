import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import { currentUser } from "@clerk/nextjs/server";

// When ready: await requireRole(['user','admin']);
export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const userName = user?.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : (user?.firstName || user?.username || "User");
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.username?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen">
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        rightContent={
        <div className="flex ml-auto text-nav text-black items-center">
            <p className="px-8">Borrow</p>
            <p className="px-8">Return</p>
            <p className="px-8">History</p>
            <p className="px-8 pr-50">Information</p>
            <UserMenu userName={userName} initials={initials} /> 
          </div>
          
        }
      />
      <div className="space-y-4">{children}</div>
    </div>
  );
}
