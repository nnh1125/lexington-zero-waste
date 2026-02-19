"use client";
import bg from "./page_background.png";
import ceramicplates from "./ceramic_plates.png";

export default function ConfirmBorrowDetailsCard() {
  return (
    <div className="min-h-screen w-screen flex bg-cover bg-center items-center justify-center align-center"
    style={{ backgroundImage: `url(${bg.src})` }}
    >
      {/* Card */}
      <div className="font-sans text-ink-600 flex flex-col items-start self-stretch w-[75vw] h-[60%] bg-white border-[2px] border-[#CCCECF] rounded-lg
        shadow-[0_0_4px_0_rgba(17,21,22,0.25)] py-[3%] px-[7%] box-border gap-[15px]">
        <h1 className="font-display text-btn text-[32px] leading-normal text-primary">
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
<div className="flex flex-row gap-[1vw] justify-item-end">
      <button 
        className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
      >
        Back
      </button>
      <button 
        className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent-orange border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
      >
        Confirm Borrow
      </button>
</div>
      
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

