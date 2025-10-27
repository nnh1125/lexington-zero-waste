'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

// Import routing component for link to sign up
import Link from 'next/link';

// Import stated variables and eye icons for password visibility
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Page() {

// Stated variable and function to toggle password visibility
const [showPassword, setShowPassword] = useState(false);
const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    // Wrap all components in a flex column
    <div
      className="flex flex-col justify-between min-h-screen bg-[#FFF9EB] text-[#08455A]"
    // style={{
    //   backgroundSize: "cover"  
    // }}
      >
      {/* Styled header */}
      <header className="bg-[#08455A] text-white p-4 font-semibold text-xl">
        LexWareShare
      </header>

      {/* Wrap all text and fields in a centered flex column */}
      <div className="flex flex-col items-center mt-8 mb-8 gap-4">
        {/* Log In heading */}
        <h1 className="text-title font-display text-[65px]">
          Log In
        </h1>

        {/* Create account message */}
        <p className="text-sub font-sans">
          Don't have an account yet?{' '}
          {/* Link to sign up page */}
          <Link
            href="/sign-up"
            className="text-sub font-sans underline" >
            Sign up
          </Link>
        </p>

        {/* Athentication context */}
        <ClerkProvider>
          {/* Initializes sign in flow */}
          <SignIn.Root>
            {/* Defines first step of sign in process */}
            <SignIn.Step name="start">
              {/* Wrap all forms in flex column */}
              <div className="flex flex-col gap-4 w-full items-center">
                
                {/* Email field */}
                <Clerk.Field
                  name="identifier"
                  className = "text-nav font-display flex flex-col">
                  <Clerk.Label className = "font-display text-black text-[20px]">
                    Email Address<span className="text-[#FF4D3D]">*</span>
                  </Clerk.Label>
                  <Clerk.Input
                    type="email"
                    className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                  {/* Sends email value to API when form is submitted */}
                  <Clerk.FieldError />
                </Clerk.Field>

                {/* Password field */}
                <Clerk.Field
                  name="password"
                  className = "text-nav font-display flex flex-col">
                  <Clerk.Label className = "font-display text-black text-[20px]">
                    {/* Red * next to field name */}
                    Password<span className="text-[#FF4D3D]">*</span>
                  </Clerk.Label>
                  <div className="relative w-[650px] h-[50px]">
                    <Clerk.Input
                      type={showPassword ? "text" : "password"} // Changes visibility of text
                      className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                    {/* Shows future password errors */}
                    <Clerk.FieldError />
                    {/* Toggle visibility eye button */}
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
                
                {/* Submit button */}
                <SignIn.Action 
                  submit 
                  className="text-[32px] w-[650px] h-[60px] bg-[#037C57] text-white rounded-lg hover:bg-[#026445] text-btn font-display pt-[5px]"
                  style={{ boxShadow: "4px 4px 0px 0px #08455A"}}
                  >
                  Log In
                </SignIn.Action>

                {/* Forgot passowrd link for future implementation */}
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

      {/* Footer */}
      <footer className="bg-[#08455A] text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
      </div>
  );
}
