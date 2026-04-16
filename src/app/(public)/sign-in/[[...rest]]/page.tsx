'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import bg from '../../bg_food.png'
import {
} from '@clerk/nextjs'

// Import routing component for link to sign up
import Link from 'next/link';

// Import stated variables and eye icons for password visibility
import { useState } from 'react';
import viewOffIcon from '@/assets/viewOff.svg';
import viewOnIcon from '@/assets/viewOn.svg';

// Import Header component
import Header from '@/components/Header';

export default function Page() {
  
// Stated variable and function to toggle password visibility
const [showPassword, setShowPassword] = useState(false);
const togglePasswordVisibility = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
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
          Don&apos;t have an account yet?{' '}
          {/* Link to sign up page */}
          <Link
            href="/sign-up"
            className="text-center text-primary mt-0 text-[23px] font-sans underline">
            Sign up
          </Link>
        </p>

        <div className="flex flex-col gap-4 w-full items-center">
          {/* Initializes sign in flow */}
          <SignIn.Root>
            {/* Defines first step of sign in process */}
            <SignIn.Step name="start">
              {/* Wrap all forms in flex column */}
              
                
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
                    <div className="flex w-[650px] border-[2px] border-primary rounded-md overflow-hidden">
                    <Clerk.Input
                      type={showPassword ? "text" : "password"}
                      className="text-[18px] text-black flex-1 min-w-0 h-[50px] p-2 border-0 rounded-none pt-[15px] focus:ring-0 focus:outline-none"
                      required/>
                    <button
                      type="button"
                      tabIndex={0}
                      onClick={togglePasswordVisibility}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="flex-shrink-0 relative z-[9999] w-14 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100/50 cursor-pointer outline-none focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      style={{ pointerEvents: 'auto' }}
                    >
                      <img src={showPassword ? viewOnIcon.src : viewOffIcon.src} alt="" className="w-10 h-10 pointer-events-none" />
                    </button>
                  </div>
                </Clerk.Field>
                
                {/* Submit button */}
                <SignIn.Action 
                  submit 
                  className="text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4"
                  style={{ boxShadow: "4px 4px 0px 0px #08455A"}}
                  // onClick={signin}
                  >
                  Log In
  
                </SignIn.Action>

                {/* Forgot passowrd link for future implementation */}
                {/* <SignIn.Action navigate="forgot-password">
                  
                </SignIn.Action> */}
              
            </SignIn.Step>
          </SignIn.Root>
            <Link
              href="/forgot-password"
              className = "underline text-[16px]">
              Forgot password
            </Link>
          </div>
          
          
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
