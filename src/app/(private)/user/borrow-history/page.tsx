import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export default async function Page() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return <div>Unauthorized</div>;
  }

  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) {
    return <div>User not found</div>;
  }

  const borrows = await prisma.borrow.findMany({
    where: { userId: user.id },
    include: {
      items: { include: { dishware: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Split borrows by status
  const currentBorrows = borrows.filter(
    (borrow) => borrow.status === "active"
  );

  const pastBorrows = borrows.filter(
    (borrow) => borrow.status === "completed"
  );

  return (
    <main className="min-h-screen min-w-screen p-8 bg-white flex flex-col pt-[50px] px-[100px] pb-[50px] gap-[30px]">

      {/* ================= CURRENT BORROWS ================= */}
      <h1 className="mb-3  text-[40px] font-display text-primary font-Rokkit font-medium">
        Currently Borrowed
      </h1>

      {currentBorrows.length === 0 ? (
        <p className="text-black">No active borrows</p>
      ) : (
        currentBorrows.map((borrow) => (
          <BorrowCard key={borrow.id} borrow={borrow} isCurrent={true} />
        ))
      )}

      {/* Divider */}
      <div className="w-full border-t border-gray-300 my-1" />

      {/* ================= PAST BORROWS ================= */}
      <h1 className="mb-3 text-[40px] font-display text-primary font-Rokkit font-medium">
        Previously Borrowed
      </h1>

      {pastBorrows.length === 0 ? (
        <p className="text-black">No completed borrows</p>
      ) : (
        pastBorrows.map((borrow) => (
          <BorrowCard key={borrow.id} borrow={borrow} isCurrent={false} />
        ))
      )}

    </main>
  );
}

/* ================= REUSABLE CARD ================= */

function BorrowCard({ borrow, isCurrent }: { borrow: any; isCurrent: boolean }) {
  const now = new Date();
  const pickupDate = new Date(borrow.pickupAt);
  const returnDueDate = new Date(borrow.returnDueAt);
  const isOverdue = returnDueDate < now && isCurrent;
  const isFuturePickup = pickupDate > now && isCurrent;
  const isPickupComplete = pickupDate <= now && isCurrent;

  return (
    <div
      className={`w-full text-black bg-white rounded-[20px] p-[20px] border mb-6 ${
        isOverdue ? "border-red-600" : "border-gray-300"
      }`}
      style={{ boxShadow: "0 0 4px 0 #CCCECF" }}
    >
      {/* ================= DATE + BUTTON ROW ================= */}
      {isCurrent ? (
        <div className="flex justify-between items-start mb-6">
          
          {/* LEFT SIDE (Grid stays the same) */}
          <div className="grid grid-cols-2 gap-4 w-full">
            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">
                Pick up after 12pm
              </p>
              <p className="text-2xl font-Rokkit font-semibold">
                {pickupDate.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                {isPickupComplete && (
                  <span className="ml-3 text-green-600 text-sm font-display">✓</span>
                )}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray font-sans mb-1">
                Return before 12pm
              </p>
              <p className="text-2xl font-sans font-semibold">
                {returnDueDate.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                {isOverdue && (
                  <span className="ml-3 text-red-600 text-sm font-sans font-bol">
                    Overdue
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* RIGHT SIDE BUTTON */}
          {(isOverdue || isFuturePickup) && (
            <div className="ml-6">
              {isOverdue ? (
                <button
                  type="button"
                  className="justify-center items-center text-white font-display h-[59px] w-[263px] border rounded-[50px] bg-[#037C57] text-2xl hover:bg-[#1E4A21] transition-colors"
                  style={{
                    border: "2px solid #08455A",
                    boxShadow: "4px 4px 0 0 #08455A",
                    padding: "20px 30px 20px 30px",
                    gap: "10px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "500",
                  }}
                >
                  Mark Returned
                </button>
              ) : (
                <button
                  type="button"
                  className="justify-center items-center text-[#08455A] font-display h-[59px] border w-[263px] rounded-[50px] bg-[#037C57] text-2xl bg-white transition-colors"
                  style={{
                    border: "2px solid #08455A",
                    boxShadow: "4px 4px 0 0 #08455A",
                    padding: "20px 30px 20px 30px",
                    gap: "10px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "500",
                  }}
                >
                  Cancel Borrow
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* PAST BORROW LAYOUT (UNCHANGED) */
        <div className="mb-6">
          <div>
            <p className="text-2xl font-sans font-semibold">
              {pickupDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          {borrow.returnedAt && (
            <div className="mt-3">
              <p className="text-sm font-sans">
                Returned{" "}
                {new Date(borrow.returnedAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ================= ITEMS (UNCHANGED) ================= */}
      <div className="flex flex-col space-y-4 pb-5 pt-5 border-t">
        {borrow.items?.map((item: any) => (
          <div key={item.id} className="flex items-center gap-4">
            <img
              src={item.dishware?.primaryImageUrl || "/placeholder.png"}
              alt={item.dishware?.name || "Item"}
              className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
              style={{
                boxShadow: "0px 0px 4px 0px rgba(17, 21, 22, 0.25)",
              }}
            />
            <div>
              <h3 className="font-sans font-semibold underline text-[23px] pb-2 w-fit">
                {item.dishware?.name || "Item"} x {item.qtyRequested}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
