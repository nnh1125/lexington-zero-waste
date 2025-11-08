import InventoryItems from "./InventoryItems";


export default function Page() {
  return (
    <main className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col gap-8 px-[5vw] py-[4vh]">
        {/* Titles and dropdowns */}
        <div>
            <h1 className="font-display text-sub text-black">Track Inventory</h1>
            <div className="flex justify-between font-display content-end">
                <div className="flex gap-4 font-display">
                    <div className="border border-gray-300 rounded-md px-4 py-2 flex items-center gap-2">
                        <input type="text" placeholder="Search by name or item type." />
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="black"/>
                        </svg>
                    </div>
                    {/* Item Type */}
                    <div className="flex flex-col">
                        <label htmlFor="item-type">Item Type</label>
                        <select id="item-type">
                            <option>All</option>
                            <option>Dishes</option>
                        </select>
                    </div>
                    {/* Amount */}
                    <div>
                        <label htmlFor="amount">Amount Available</label>
                        <div>
                            <button>-</button>
                            <input type="number" placeholder="Any"/>
                            <button>+</button>
                        </div>
                    </div>
                    {/* Material */}
                    <div className="flex flex-col">
                        <label htmlFor="material">Material</label>  
                        <select id="material">
                            <option>All</option>
                            <option>Plastic</option>
                            <option>Wood</option>
                        </select>
                    </div>
                    <button className="bg-[#2C3538] text-white rounded-[50px] border-[3px] border-secondary shadow-[4px_4px_0_0_secondary] p-[1vh]">Apply</button>
                </div>
                <button className="bg-[#2C3538] text-white rounded-[50px] border-[3px] border-secondary shadow-[4px_4px_0_0_secondary] p-[1vh]">Add Items</button>
            </div>
        </div>

        {/* Inventory items table */}
        <div>
            <InventoryItems />
            <InventoryItems />
        </div>

        {/* pagination */}
        <div>

        </div>
    </main>
  );
}