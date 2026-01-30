import Image from "next/image";

export default function BorrowsBox() {
  return (
    <div className="w-full h-20 p-4 flex flex-col">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-h1 text-black">Recently Borrowed</h2>
            <a href="#" className="text-primary" style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-help)", fontWeight: "var(--weight-regular)"}}>View Borrow History</a>
        </div>
        <div className="flex-col justify-between items-center py-2 px-8 border-2 border-gray-300 rounded-md">
            <div className="text-black flex flex-row justify-between items-center">
                <div>
                    <p>Pick up after 12pm</p>
                    <p>October 4, 2025</p>
                </div>
                <div>
                    <p>Return before 12pm</p>
                    <p>October 11, 2025</p>
                </div>
                <button>
                    <div
                      className="px-8 rounded-full border-2 border-primary text-btn text-primary flex items-center justify-center"
                      style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
                    >
                      Cancel Borrow
                    </div>
                </button>
            </div>
            <hr className="border-t border-gray-300" />
            <div className="text-black">
                <div>
                    <Image
                      src="/plates.png"
                      width={50}
                      height={50}
                      alt="plates"/>
                    <p>Ceramic Plates x 10</p>
                </div>
                <div>
                    <Image
                      src="/dispenser.png"
                      width={50}
                      height={50}
                      alt="dispenser"/>
                    <p>5 Gallon Beverage Dispesner x 1</p>
                </div>
                <div>
                    <Image
                      src="/forks.png"
                      width={50}
                      height={50}
                      alt="forks"/>
                    <p>Stainless Steel Forks x 10</p>
                </div>
            </div>
        </div>

    </div>

  );
}