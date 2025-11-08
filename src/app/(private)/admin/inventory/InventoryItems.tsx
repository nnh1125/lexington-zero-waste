import sampleImage from "./ceramic_plates 1.png";

export default function InventoryItems() {
    return (
        <div className="overflow-x-auto font-display text-black min-h-[40vh] border border-gray-300 rounded-lg p-6 mb-8 shadow-[0_0_4px_0_#CCCECF]">
            <div className="flex justify-row justify-between content-center items-center">
                <h1 className="font-display text-sub">Ceramic Plates</h1>
                <div className="flex justify-center gap-4">
                    <div className="flex items-center gap-3 justify-center text-center content-center text-[1rem] text-secondary rounded-[50px] border-[2px] border-secondary shadow-[2px_2px_0_0_#037C57] px-[1vw] py-[0.5vh]">
                        <button className="mt-[0.8vh]">Edit</button>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C20.8027 6.94749 20.8762 6.8376 20.9264 6.71663C20.9766 6.59565 21.0024 6.46597 21.0024 6.335C21.0024 6.20403 20.9766 6.07435 20.9264 5.95338C20.8762 5.83241 20.8027 5.72252 20.71 5.63L18.37 3.29C18.2775 3.1973 18.1676 3.12375 18.0466 3.07357C17.9257 3.02339 17.796 2.99756 17.665 2.99756C17.534 2.99756 17.4043 3.02339 17.2834 3.07357C17.1624 3.12375 17.0525 3.1973 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z" fill="#037C57"/>
                        </svg>
                    </div>
                    <button className="flex items-center gap-2 justify-center text-center text-[1rem] text-primary rounded-[50px] border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] p-[1vh] pt-[1.5vh] mr-[0.5vw]">View Details</button>
                </div>
            </div>
            <hr className="my-4 border-gray-300" />
            <div className="flex flex-row gap-[5vw] font-sans">
                <img className="w-[20%]" src={sampleImage.src} alt="" />
                <div className="w-[25%] flex flex-col justify-between p-[1vh] items-start">
                    <div>
                        <p>Item Type</p>
                        <p className="font-bold">Plate</p>
                    </div>
                    <div>
                        <p>Currently Available</p>
                        <p className="font-bold">10</p>
                    </div>
                    <div>
                        <p>Total Quantity</p>
                        <p className="font-bold">20</p>
                    </div>
                </div>
                <div className="w-[25%] flex flex-col justify-between p-[1vh] items-start">
                    <div>
                        <p>Material</p>
                        <p className="font-bold">Ceramic</p>
                    </div>
                    <div>
                        <p>Size</p>
                        <p className="font-bold">10" diameter</p>
                    </div>
                    <div>
                        <p>Location</p>
                        <p className="font-bold">Lexington, MA</p>
                    </div>
                </div>
                <div>
                    <p className="mb-[1vh]">Description</p>
                    <p>Handcrafted ceramic plates, perfect for serving appetizers and main courses. Made from high-quality clay and glazed with a durable finish.</p>
                </div>
            </div>
        </div>

    );
}