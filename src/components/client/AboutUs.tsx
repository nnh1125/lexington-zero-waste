"use client";

export default function AboutUs() {
  return (
    <div className="h-full flex justify-center items-center gap-2 text-[#FFF9EB]">
        <button  
          style={{ fontFamily: 'var(--font-display)', 
          fontSize: 'var(--fs-help)' }} 
          onClick={() => {
            document.getElementById("about-section")?.scrollIntoView({
              behavior: "smooth"
            });
          }}>
            About Us</button>
    </div>
  );
}