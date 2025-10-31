

export default function Page() {
  return (
    <main className="bg-white min-h-screen min-w-screen p-8 text-black">
        {/* Titles and dropdowns */}
        <div>
            <h1>Track Inventory</h1>
            <div>
                <input type="text" placeholder="Search by name or item type." />
                {/* Item Type */}
                <select>
                    <option>All</option>
                    <option>Dishes</option>
                </select>
                {/* Amount */}
                <div>
                    <button>-</button>
                    <input type="number" placeholder="Any"/>
                    <button>+</button>
                </div>
                {/* Material */}
                <div>

                </div>
                <button>Apply Filters</button>
                <button>Add Items</button>
            </div>
        </div>

        {/* Inventory items table */}
        <div>

        </div>

        {/* pagination */}
        <div>

        </div>
    </main>
  );
}