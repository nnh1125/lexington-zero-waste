/*** CHANGED — convert to Client Component so hooks can be used ***/
"use client";
/*** import { prisma } from "@/lib/prisma"; ***/
import InventoryItems from "./InventoryItems";

/*** CHANGED — add useState and useEffect ***/
import { useState, useEffect } from "react";



export default function Page() {

  /*** CHANGED — local state for filters ***/
  const [nameFilter, setNameFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [amountAvailable, setAmountAvailable] = useState("");
  const [materials, setMaterials] = useState(["Glass", "Pyrex"]);
  const [dishware, setDishware] = useState([]);

  /*** CHANGED — fetch dishware with optional params ***/
  const fetchDishware = async () => {
    const params = new URLSearchParams();

    if (nameFilter) params.append("name", nameFilter);
    if (categoryFilter && categoryFilter !== "All") params.append("category", categoryFilter);
    if (amountAvailable) params.append("amountAvailable", amountAvailable);
    materials.forEach((mat) => params.append("material", mat));

    const url = "/api/dishware" + (params.toString() ? `?${params}` : "");

    const res = await fetch(url);
    const data = await res.json();
    setDishware(data);
  };

  /*** CHANGED — load full database on first load ***/
  useEffect(() => {
    fetchDishware();
  }, []);

  return (
    <main className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]">

      {/* Titles and dropdowns */}
      <div className="mb-8">
        <h1 className="font-display text-sub text-black">Track Inventory</h1>
        <div className="flex justify-between font-sans mt-[-2vh] items-end">
          <div className="flex gap-4 items-end">

            {/* Search bar */}
            <div className="border-2 border-s-black rounded-md px-4 py-2 flex gap-2 h-[6vh] w-[20vw]">
              <input
                className="border-none focus:outline-none w-[90%] text-gray-40"
                type="text"
                placeholder="Search by name or item type."
                /*** CHANGED — hook into filter ***/
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
              />
            </div>

            {/* Item Type */}
            <div className="flex flex-col">
              <label className="font-[0.5rem] font-display mb-[-0.1vh]" htmlFor="item-type">Item Type</label>
              <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw] justify-between items-center">
                <select
                  id="item-type"
                  className="appearance-none"
                  /*** CHANGED ***/
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Dishes</option>
                </select>
              </div>
            </div>

            {/* Amount Available */}
            <div className="flex flex-col">
              <label className="font-[0.5rem] font-display mb-[-0.1vh]" htmlFor="amount">Amount Available</label>
              <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw]">
                <button className="text-2xl font-bold leading-none hover:text-[#143A4A]"
                  /*** CHANGED ***/
                  onClick={() =>
                    setAmountAvailable((prev) => String(Math.max(0, (parseInt(prev) || 0) - 1)))
                  }
                >
                  -
                </button>

                <input
                  className="mx-4 w-[75%] appearance-none"
                  type="number"
                  placeholder="Any"
                  /*** CHANGED ***/
                  value={amountAvailable}
                  onChange={(e) => setAmountAvailable(e.target.value)}
                />

                <button className="text-2xl font-bold leading-none hover:text-[#143A4A]"
                  /*** CHANGED ***/
                  onClick={() =>
                    setAmountAvailable((prev) => String((parseInt(prev) || 0) + 1))
                  }
                >
                  +
                </button>
              </div>
            </div>

            {/* Material Tags (you already display static ones) */}

            {/* Apply Button */}
            <button
              className="bg-[#2C3538] text-white font-display text-btn rounded-md border-[3px] border-#2C3538 pt-[0.7vh] w-[8vw] h-[6.5vh]"
              /*** CHANGED — call API with filters ***/
              onClick={fetchDishware}
            >
              Apply
            </button>
          </div>

          <button className="bg-secondary text-white font-display text-btn rounded-md border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] border-#2C3538 pt-[0.7vh] w-[13vw] h-[5vh] mb-[0.5vh]">
            Add Items
          </button>
        </div>
      </div>

      {/* Inventory items table */}
      <div>
        {dishware.map((dish: any) => (
          <InventoryItems key={dish.id} dish={dish} />
        ))}
      </div>

      {/* Pagination (unchanged) */}
      <div className="font-sans">
        ...
      </div>
    </main>
  );
}
