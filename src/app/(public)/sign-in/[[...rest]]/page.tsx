'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import { useSignIn } from "@clerk/nextjs";
import bg from '../../bg_food.png'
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

// Import Header component
import Header from '@/components/Header';

export default function Page() {
  
// Stated variable and function to toggle password visibility
const [showPassword, setShowPassword] = useState(false);
const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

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
        {/* Log In heading */}
        <h1 className="text-primary text-center mb-1 font-display text-[60px]">
          Log In
        </h1>

        {/* Create account message */}
        <p className="text-center text-primary mt-0 pb-[20px] text-[23px] font-sans">
          Don't have an account yet?{' '}
          {/* Link to sign up page */}
          <Link
            href="/sign-up"
            className="text-center text-primary mt-0 text-[23px] font-sans underline">
            Sign up
          </Link>
        </p>


          {/* Initializes sign in flow */}
          <SignIn.Root
            fallbackRedirectUrl="/dashboard"
            forceRedirectUrl="/dashboard"
          >
            {/* Defines first step of sign in process */}
            <SignIn.Step name="start">
              {/* Wrap all forms in flex column */}
              <div className="flex flex-col gap-4 w-full items-center">
                
                {/* Email field */}
                <Clerk.Field
                  name="identifier"
                  className = "text-nav font-display flex flex-col gap-0">

                    
                  <Clerk.Label className = "mb-0 text-black text-[20px]">
                    Email Address<span className="text-danger">*</span>
                  </Clerk.Label>
                  <Clerk.Input
                    type="email"
                    className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                    required
                    />
                  {/* Sends email value to API when form is submitted */}
                  <Clerk.FieldError className = "text-red"/>
                </Clerk.Field>

                {/* Password field */}
                <Clerk.Field
                  name="password"
                  className = "text-nav font-display flex flex-col">
                  <Clerk.Label className = "mb-0 text-black text-[20px]">
                    {/* Red * next to field name */}
                    Password<span className="text-danger">*</span>
                  </Clerk.Label>
                  <div className="relative w-[650px] h-[50px]">
                    <Clerk.Input
                      type={showPassword ? "text" : "password"} // Changes visibility of text
                      className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                      required/>
                    {/* Shows future password errors */}
                    <Clerk.FieldError className = "text-red"/>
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
                        fill="var(--secondary-1)"
                        stroke="white"
                        strokeWidth="2"/>
                      ) : (
                      <Eye
                        className="w-10 h-10"
                        fill="var(--secondary-1)"
                        stroke="white"
                        strokeWidth="2"/>
                      )}
                    </button>
                  </div>
                </Clerk.Field>
                
                {/* Submit button */}
                <SignIn.Action 
                  submit 
                  className="text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
                  style={{ boxShadow: "4px 4px 0px 0px #08455A"}}
                  // onClick={signin}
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
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
      </div>
  );
}
