'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import bg from '../bg_food.png'

// Import routing component for link to sign up
import Link from 'next/link';

// Import Header component
import Header from '@/components/Header';
import ForgotPassword from '@/components/ForgotPassword';

export default function Page() {
  return (
    // Wrap all components in a flex column
    <div
      className="flex flex-col justify-between min-h-screen bg-neutral-light text-primary bg-cover"
      style={{ backgroundImage: `url(${bg.src})` }}
      >
      {/* Use Header component */}
      <Header
        titleColor="white"
        headerColor="#08455A"
      />

      {/* Wrap all text and fields in a centered flex column */}
      <div className="flex flex-col items-center mt-8 mb-8 gap-4">

        {/* Box */}
        <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
          style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
        >
        {/* Forgot Password heading */}
        <h1 className="text-primary text-center mb-1 font-display text-[50px]">
          Forgot Your Password?
        </h1>
        <p className="text-center text-primary mt-0 pb-[20px] text-[23px] font-sans">
          Enter your email or phone number and we'll send you a reset code
        </p>
          <ForgotPassword></ForgotPassword>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
      </div>
  )
}