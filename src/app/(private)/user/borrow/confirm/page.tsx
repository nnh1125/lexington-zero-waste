"use client";
import ceramicplates from "./ceramic_plates.png";

export default function ConfirmBorrowDetailsCard() {
  return (
    <div className="min-h-screen w-screen flex items-center justify-center">
      {/* Card */}
      <div className="flex flex-col items-start self-stretch w-[1028px] h-[455px] bg-white border-[2px] border-[#CCCECF] rounded-[20px]
        shadow-[0_0_4px_0_rgba(17,21,22,0.25)] px-[100px] py-[50px] gap-[20px] box-border">
        <h1 className="font-normal text-[32px] leading-normal text-[#08455A]">
        Confirm Borrow Details
        </h1>

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        <div className="flex flex-col gap-[20px] w-full">
          <ItemRow name="Ceramic Plates" qty={10} imgSrc={ceramicplates.src} />
          <ItemRow name="5 Gallon Beverage Dispenser" qty={1} imgSrc={ceramicplates.src} />
          <ItemRow name="Stainless Steel Forks" qty={10} imgSrc={ceramicplates.src} />
        </div>

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        {/* date */}
        <div className="flex flex-row justify-between w-full">
          <div className="flex flex-col gap-[6px]">
            <p className="font-lexend text-[12px] text-[#666A6C] leading-none">
              Pick up
            </p>
            <p className="font-lexend font-normal text-[18px] text-blacks leading-none">
              October 4, 2025 after 12:00 pm
            </p>
          </div>

          <div className="flex flex-col gap-[6px]">
            <p className="font-lexend text-[12px] text-[#666A6C] leading-none">
              Return
            </p>
            <p className="font-lexend font-normal text-[18px] text-blacks leading-none">
              October 11, 2025 before 12:00 pm
            </p>
          </div>
        </div>
{/*button*/}
      </div>
    </div>
  );
}

function ItemRow({
  name,
  qty,
  imgSrc,
}: {
  name: string;
  qty: number;
  imgSrc: string;
}) {
  return (
    <div className="flex flex-row items-center gap-[16px]">
      <img
        className="w-[40px] h-[40px] border border-[#CCCECF] rounded-[8px] shadow-[0_0_4px_0_#CCCECF] object-cover"
        src={imgSrc}
        alt={name}
      />
      <p className="font-lexend text-[18px] text-blacks">
        {name} <span className="text-[#666A6C]">x {qty}</span>
      </p>
    </div>
  );
}

