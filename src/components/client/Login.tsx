"use client";

export default function Login() {
  return (
    <div className="h-full flex justify-center items-center gap-2 text-[#FFF9EB]">
        <button 
          style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--fs-help)' }}
          onClick={() => (window.location.href = '/sign-in')}>
            Log In</button>
    </div>
  );
}