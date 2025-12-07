"use client";

export default function Login() {
  return (
    <div className="h-full flex justify-center items-center gap-2 text-[#FFF9EB] text-nav">
        <button 
          style={{ fontFamily: 'var(--font-display)'}}
          onClick={() => (window.location.href = '/sign-in')}>
            Log In</button>
    </div>
  );
}