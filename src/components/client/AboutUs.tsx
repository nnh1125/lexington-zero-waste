"use client";

export default function AboutUs() {
  return (
    <div className="h-full flex justify-center items-center gap-2 text-[#FFF9EB] text-nav">
        <button  
          className="text-btn"
          onClick={() => {
            document.getElementById("about-section")?.scrollIntoView({
              behavior: "smooth"
            });
          }}>
            About Us</button>
    </div>
  );
}