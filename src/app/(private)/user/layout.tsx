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
          <div className="ml-auto text-[(var(--fs-nav)] text-black flex flex-row justify-center items-center">
            <p className="px-8">Borrow</p>
            <p className="px-8">Return</p>
            <p className="px-8">History</p>
            <p className="px-8 pr-20">Information</p>
            <UserMenu userName={userName} initials={initials} />
            <button
              className="flex-1 py-2 px-2 rounded-md border-2 border-primary  text-[(var(--font-size-p)] bg-accent"
              style={{
                  boxShadow: "5px 5px 0 var(--neutral-dark)" 
              }}
              >
              My Items (0)
            </button>
          </div>
        }
      />
      <div className="space-y-4">{children}</div>
    </div>
  );
}
