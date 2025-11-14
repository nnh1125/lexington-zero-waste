import sampleImage from "../edit/ceramic_plates 1.png";
export default function ViewItemPage() {
    return (
        <div className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]">
            <div>
                <div>

                </div>
                <div>
                    <div>
                        <div className="flex font-display flex-row justify-between items-center mb-4 content-center">
                            <h1 className="text-h1 text-blacks mr-4 mt-[1vh]">Ceramic Plates</h1>
                            <button className="flex items-center gap-2 justify-center text-center text-[1rem] text-[#CC3D30] rounded-[50px] border-[2px] border-[#CC3D30] shadow-[2px_2px_0_0_#CC3D30] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Edit</button>
                            <button className="flex items-center gap-2 justify-center text-center text-[1rem] text-[#CC3D30] rounded-[50px] border-[2px] border-[#CC3D30] shadow-[2px_2px_0_0_#CC3D30] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Delete</button>
                        </div>
                        <hr className="my-4 border-gray-300 mt-[-2] h-2" />
                        <p>hello</p>
                        <div>

                        </div>
                    </div>
                    <img src="" alt="" />
                </div>
            </div>
            {/* upper portion */}
            <div className="font-sans flex flex-col">
                <div className="font-display flex flex-row justify-between items-center">
                    <div className="flex flex-row justify-between items-center mb-4 content-center"> 

                    </div>
                    <div className="flex flex-row justify-between items-center mb-4">
                        <button className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent-orange border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Cancel</button>
                        <button className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Save Changes</button>
                    </div>
                </div>
                <hr className="my-4 border-gray-300 mt-[-2] h-2" />
                <div className="flex flex-row">
                    <div className="w-[65%] flex flex-col gap-4 pr-8">
                        <div>
                            <p>Item Name</p>
                            <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[6vh] mb-[-8] w-[100%]" type="text" placeholder="Ceramic Plates" />
                        </div>
                        <div>
                            <p>Description</p>
                            <textarea className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[18vh] w-[100%]" placeholder="Ceramic plates are a sustainable alternative to plastic plates." />
                        </div>
                        <div className="flex flex-row gap-12">
                            <div>
                                <p>Item Type</p>
                                <div className="flex items-center border-2 border-[#CCCECF] rounded-md px-2 py-2 h-[5vh] w-[10vw] justify-between">
                                    <select className="appearance-none" >
                                        <option>Plate</option>
                                        <option>Dish</option>
                                    </select>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M19 9L12 16L5 9" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                            </div>
                            <div>
                                <p>Available</p>
                                <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" type="number" placeholder="10" />
                            </div>
                            <div>
                                <p>Total Quantity</p>
                                <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" type="number" placeholder="100" />
                            </div>
                            <div>
                                <p>Size</p>
                                <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" type="text" placeholder="Small" />
                            </div>
                        </div>
                        <div className="flex flex-row gap-8">
                            <div>
                                <p>Location</p>
                                <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" type="text" placeholder="Lexington, MA" />
                            </div>
                            <div>
                                <p>Material</p>
                                <div className="flex items-center border-2 border-[#CCCECF] rounded-md px-1 py-1 h-[5vh] items-between">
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
                                    <button className="text-2xl leading-none px-2 hover:text-[#143A4A]">+</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="relative w-[30vw] h-[40vh] rounded-xl border-2 border-gray-300 shadow-sm overflow-hidden flex items-center justify-center group cursor-pointer">
                        <img className="w-[30vw] h-[40vh] absolute inset-0 object-contain object-cover opacity-50 group-hover:opacity-40 transition" src={sampleImage.src} alt="Ceramic Plates" />
                        {/* Upload overlay */}
                        <div className="relative flex flex-col items-center justify-center text-center">
                            {/* Upload Icon */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60" fill="none">
                                <path d="M30 7.5V37.5M30 7.5L42.5 20M30 7.5L17.5 20M52.5 37.5V47.5C52.5 48.8261 51.9732 50.0979 51.0355 51.0355C50.0979 51.9732 48.8261 52.5 47.5 52.5H12.5C11.1739 52.5 9.90215 51.9732 8.96447 51.0355C8.02678 50.0979 7.5 48.8261 7.5 47.5V37.5" stroke="black" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            {/* Upload text */}
                            <p className="text-black font-display mt-2">Upload Photo</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}