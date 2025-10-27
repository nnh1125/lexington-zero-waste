'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import Link from 'next/link';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

// import { SignIn } from '@clerk/nextjs'

export default function Page() {

const [showPassword, setShowPassword] = useState(false);

const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="flex flex-col justify-between min-h-screen bg-[#FFF9EB] text-[#08455A]"
    // style={{
    //   backgroundSize: "cover"  
    // }}
    
    >
      <header className="bg-[#08455A] text-white p-4 font-semibold text-xl">
        LexWareShare
      </header>
      {/* <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center gap-6 w-[700px]"> */}
      <div className="flex flex-col items-center mt-8 mb-8 gap-4">
        <h1 className="text-title font-display text-[65px]">
          Log In
        </h1>

        <p className="text-sub font-sans">
          Don't have an account yet?{' '}
          <Link
            href="/sign-up"
            className="text-sub font-sans underline" >
            Sign up
          </Link>
        </p>
        
        <ClerkProvider>
          <SignIn.Root>
            <SignIn.Step name="start">
              <div className="flex flex-col gap-4 w-full items-center">
                <Clerk.Field
                  name="identifier"
                  className = "text-nav font-display flex flex-col"
                  >
                  <Clerk.Label className = "font-display text-black text-[20px]">
                    Email Address<span className="text-[#FF4D3D]">*</span>
                  </Clerk.Label>
                  <Clerk.Input
                    type="email"
                    className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                  <Clerk.FieldError />
                </Clerk.Field>

                <Clerk.Field
                  name="password"
                  className = "text-nav font-display flex flex-col">
                  <Clerk.Label className = "font-display text-black text-[20px]">
                    Password<span className="text-[#FF4D3D]">*</span>
                  </Clerk.Label>
                  <div className="relative w-[650px] h-[50px]">
                    <Clerk.Input
                      type={showPassword ? "text" : "password"}
                      className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                    <Clerk.FieldError />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                      {showPassword ? (
                      <EyeOff
                        className="w-10 h-10"
                        fill="#037C57"
                        stroke="#FFFFFF"
                        strokeWidth="2"/>
                      ) : (
                      <Eye
                        className="w-10 h-10"
                        fill="#037C57"
                        stroke="#FFFFFF"
                        strokeWidth="2"/>
                      )}
                    </button>
                  </div>
                </Clerk.Field>

                <SignIn.Action 
                  submit 
                  className="text-[32px] w-[650px] h-[60px] bg-[#037C57] text-white rounded-lg hover:bg-[#026445] text-btn font-display pt-[5px]"
                  style={{ boxShadow: "4px 4px 0px 0px #08455A"}}
                  >
                  Log In
                </SignIn.Action>
                <SignIn.Action navigate="forgot-password">
                  <Link
                    href="/forgot-password"
                    className = "underline text-[16px]">
                    Forgot password
                  </Link>
                </SignIn.Action>

              </div>
            </SignIn.Step>
          </SignIn.Root>
        </ClerkProvider>
      </div>

      <footer className="bg-[#08455A] text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
      </div>
  );
}
