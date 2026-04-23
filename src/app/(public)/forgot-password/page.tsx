'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import bg from '../bg_food.png'
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import ForgotPassword from '@/components/ForgotPassword';

export default function Page() {
  const [codeSent, setCodeSent] = useState(false)

  return (
    <div
      className="flex flex-col justify-between min-h-screen bg-neutral-light text-primary bg-cover"
      style={{ backgroundImage: `url(${bg.src})` }}
    >
      <Header titleColor="white" headerColor="#08455A" />

      <div className="flex flex-col items-center mt-8 mb-8 gap-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
          style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
        >
          {/* Heading swaps based on step */}
          <h1 className="text-primary text-center mb-1 font-display text-[50px]">
            {codeSent ? 'Set New Password' : 'Forgot Your Password?'}
          </h1>
          <p className="text-center text-primary mt-0 pb-[20px] text-[23px] font-sans">
            {codeSent
              ? 'Enter the code sent to your email and choose a new password.'
              : "Enter your email and we'll send you a reset code"}
          </p>

          <ForgotPassword onCodeSent={setCodeSent} />

          <p className="text-center text-[16px] font-sans mt-4">
            <Link href="/sign-up" className="underline text-primary">Sign up</Link>
            {' or '}
            <Link href="/sign-in" className="underline text-primary">Log in</Link>
          </p>
        </div>
      </div>

      <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
    </div>
  )
}