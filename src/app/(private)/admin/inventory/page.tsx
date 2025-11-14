import {prisma} from "@/lib/prisma";
import InventoryItems from "./InventoryItems";


export default async function Page() {
    const dishware = await prisma.dishware.findMany({
        orderBy : { createdAt: "desc"},
    });
  return (
    <main className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]">
        {/* Titles and dropdowns */}
        <div className="mb-8">
            <h1 className="font-display text-sub text-black">Track Inventory</h1>
            <div className="flex justify-between font-sans mt-[-2vh] items-end">
                <div className="flex gap-4 items-end">
                    <div className="border-2 border-s-black rounded-md px-4 py-2 flex gap-2 h-[6vh] w-[20vw]">
                        <input className="border-none focus:outline-none w-[90%] text-gray-40" type="text" placeholder="Search by name or item type." />
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="black"/>
                        </svg>
                    </div>
                    {/* Item Type */}
                    <div className="flex flex-col">
                        <label className="font-[0.5rem] font-display mb-[-0.1vh]" htmlFor="item-type">Item Type</label>
                        <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw] justify-between items-center">
                            <select id="item-type" className="appearance-none">
                                <option>All</option>
                                <option>Dishes</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path d="M19 9L12 16L5 9" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>

                    </div>
                    {/* Amount */}
                    <div className="flex flex-col">
                        <label className="font-[0.5rem] font-display mb-[-0.1vh]" htmlFor="amount">Amount Available</label>
                        <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw]">
                            <button className="text-2xl font-bold leading-none hover:text-[#143A4A]">-</button>
                            <input className="mx-4 w-[75%] appearance-none" type="number" placeholder="Any"/>
                            <button className="text-2xl font-bold leading-none hover:text-[#143A4A]">+</button>
                        </div>
                    </div>
                    {/* Material */}
                    <div className="flex flex-col">
                        <label className="font-[0.5rem] font-display mb-[-0.1vh]" htmlFor="material">Material</label>  
                         {/* Outer container */}
                        <div className="flex items-center border-2 border-s-black rounded-md px-1 py-3 h-[6vh] items-between">
                            {/* Tag 1 */}
                            <div className="flex items-center border-1 border-gray-400 rounded-md px-2 py-1 mr-1">
                                <span className="mr-1 font-medium">Glass</span>
                                <button className="font-bold text-lg leading-none hover:text-red-500">×</button>
                            </div>

                            {/* Tag 2 */}
                            <div className="flex items-center border-1 border-gray-400 rounded-md px-2 py-1 mr-1">
                                <span className="mr-1 font-medium">Pyrex</span>
                                <button className="font-bold text-lg leading-none hover:text-red-500">×</button>
                            </div>

                            {/* Add button */}
                            <button className="text-2xl font-bold leading-none px-2 hover:text-[#143A4A]">+</button>
                        </div>
                    </div>
                    <button className="bg-[#2C3538] text-white font-display text-btn rounded-md border-[3px] border-#2C3538 pt-[0.7vh] w-[8vw] h-[6.5vh]">Apply</button>
                </div>
                <button className="bg-secondary text-white font-display text-btn rounded-md border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] border-#2C3538 pt-[0.7vh] w-[13vw] h-[5vh] mb-[0.5vh]">Add Items</button>
            </div>
        </div>

        {/* Inventory items table */}
        <div>
            {dishware.map((dish: any) => (
            <InventoryItems key={dish.id} dish={dish} />
            ))}
        </div>

        {/* pagination */}
        <div className="font-sans">
            <div className="flex items-start justify-center gap-4 text-lg select-none">
                {/* Previous */}
                <button
                    className="flex flex-col items-center gap-1 text-gray-400 hover:text-black disabled:text-gray-300 py-[0.6vh]"
                    disabled
                >
                    <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    <span className="font-medium">Previous</span>
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-3">
                    <button className="font-bold underline">1</button>
                    <button className="hover:underline">2</button>
                    <button className="hover:underline">3</button>
                    <button className="hover:underline">4</button>
                    <button className="hover:underline">5</button>
                    <button className="hover:underline">6</button>
                    <button className="hover:underline">7</button>
                </div>

                {/* Next */}
                <button className="flex flex-col items-center gap-1 text-black hover:underline py-[0.6vh]">
                    <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="font-medium">Next</span>
                </button>
                </div>

        </div>
    </main>
  );
}