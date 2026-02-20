import Image from "next/image";

export default function BorrowsBox() {
  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 py-4 px-8 border-2 border-gray-300 rounded-md">

        {/* Dates + Button */}
        <div className="flex justify-between items-center text-black">
          <div>
            <p>Pick up after 12pm</p>
            <p>October 4, 2025</p>
          </div>

          <div>
            <p>Return before 12pm</p>
            <p>October 11, 2025</p>
          </div>

          <button
            className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-white bg-[var(--secondary-1)] inline-flex items-center justify-center"
            style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
          >
            Mark Returned
          </button>
        </div>

        <hr className="border-t border-gray-300" />

        {/* Items */}
        <div className="flex flex-col gap-3 text-black">
          <div className="flex items-center gap-3">
            <Image src="/plates.png" width={50} height={50} alt="plates" />
            <p>Ceramic Plates x 10</p>
          </div>

          <div className="flex items-center gap-3">
            <Image src="/dispenser.png" width={50} height={50} alt="dispenser" />
            <p>5 Gallon Beverage Dispenser x 1</p>
          </div>

          <div className="flex items-center gap-3">
            <Image src="/forks.png" width={50} height={50} alt="forks" />
            <p>Stainless Steel Forks x 10</p>
          </div>
        </div>

      </div>
    </div>
  );
}