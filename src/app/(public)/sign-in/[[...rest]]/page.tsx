'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import bg from '../../bg_food.png'
import Link from 'next/link';
import { useState } from 'react';
import viewOffIcon from '@/assets/viewOff.svg';
import viewOnIcon from '@/assets/viewOn.svg';
import Header from '@/components/Header';

export default function Page() {
  const [showPassword, setShowPassword] = useState(false);
  
  const togglePasswordVisibility = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setShowPassword(!showPassword);
  };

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
          <h1 className="text-primary text-center mb-1 font-display text-[60px]">Log In</h1>

          <p className="text-center text-primary mt-0 pb-[20px] text-[23px] font-sans">
            Don&apos;t have an account yet?{' '}
            <Link href="/sign-up" className="text-center text-primary mt-0 text-[23px] font-sans underline">
              Sign up
            </Link>
          </p>

<<<<<<< HEAD
        <div className="flex flex-col gap-4 w-full items-center">
          {/* Initializes sign in flow */}
=======
>>>>>>> main
          <SignIn.Root>
            <SignIn.Step name="start">
<<<<<<< HEAD
              {/* Wrap all forms in flex column */}
              
=======
              <div className="flex flex-col gap-4 w-full items-center">
>>>>>>> main
                
                {/* Email field */}
                <Clerk.Field name="identifier" className="text-nav font-display flex flex-col gap-0">
                  <Clerk.Label className="mb-0 text-black text-[20px]">
                    Email Address<span className="text-danger">*</span>
                  </Clerk.Label>
                  <Clerk.Input
                    type="email"
                    className="text-[18px] text-black w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                    required
                  />
                  <Clerk.FieldError className="text-red-500 font-sans text-sm mt-1" />
                </Clerk.Field>

                {/* Password field */}
                <Clerk.Field name="password" className="text-nav font-display flex flex-col">
                  <Clerk.Label className="mb-0 text-black text-[20px]">
                    Password<span className="text-danger">*</span>
                  </Clerk.Label>
                  
                  {/* Password Input Container - Logic for Red Box on Error */}
                  <div className="flex w-[650px] overflow-hidden transition-colors duration-200">
                    <Clerk.Input
                      type={showPassword ? "text" : "password"}
                      /* The logic below applies the red border style when Clerk detects an error.
                         We use the 'data-[invalid]:' selector which Clerk automatically toggles.
                      */
                      className="text-[18px] text-black flex-1 min-w-0 h-[50px] p-2 pt-[15px] border-[2px] border-primary rounded-l-md focus:ring-0 focus:outline-none 
                                 data-[invalid]:border-[#CC3D30] data-[invalid]:bg-white"
                      required
                    />
                    
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      /* Matching the red border logic for the button half */
                      className="flex-shrink-0 relative z-[9999] w-14 flex items-center justify-center border-[2px] border-l-0 border-primary rounded-r-md bg-white hover:bg-gray-100/50 cursor-pointer outline-none focus:outline-none
                                 peer-data-[invalid]:border-[#CC3D30]"
                      style={{ pointerEvents: 'auto' }}
                    >
                      <img src={showPassword ? viewOnIcon.src : viewOffIcon.src} alt="" className="w-10 h-10 pointer-events-none" />
                    </button>
                  </div>

                  {/* INCORRECT PW FEATURE: Helper Text Box */}
                  <Clerk.FieldError className="mt-2">
                    {/* Your exact CSS styles applied here */}
                    <div style={{
                      color: '#CC3D30',
                      fontFamily: 'Lexend',
                      fontSize: '15px',
                      fontWeight: '400',
                    }}>
                      Incorrect Password
                    </div>
                  </Clerk.FieldError>
                </Clerk.Field>
                
                <SignIn.Action 
                  submit 
                  className="text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4 cursor-pointer"
                  style={{ boxShadow: "4px 4px 0px 0px #08455A"}}
                >
                  Log In
                </SignIn.Action>

<<<<<<< HEAD
                {/* Forgot passowrd link for future implementation */}
                {/* <SignIn.Action navigate="forgot-password">
                  
                </SignIn.Action> */}
              
=======
                <SignIn.Action navigate="forgot-password">
                  <Link href="/forgot-password" rural-none="true" className="underline text-[16px]">
                    Forgot password
                  </Link>
                </SignIn.Action>
              </div>
>>>>>>> main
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

      <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
        © 2025 Lexington Zero Waste<br />
        <span>lexzerowaste.org | Facebook</span>
      </footer>
    </div>
  );
}