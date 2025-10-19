'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import Link from 'next/link';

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
  return (
    <div className="flex flex-col justify-between min-h-screen bg-[#FFF9EB] text-[#08455A]">
      <header className="bg-[#08455A] text-white p-4 font-semibold text-xl">
        LexWareShare
      </header>

      <div className="flex flex-col items-center mt-8 mb-8 gap-1">
      <h1 className="text-2xl font-bold text-[#08455A] text-center mb-1">Log In</h1>
      <p className="text-center text-[#08455A] mt-0">Don't have an account yet?
      <Link href="/sign-up" className="underline">
        Sign up
      </Link>
      </p>
      <ClerkProvider>
      <SignIn.Root>
        
        <SignIn.Step name="start">
        <div className="flex flex-col gap-4 w-full items-center">
          <Clerk.Field name="identifier" className = "flex flex-col">
            <Clerk.Label>Email Address*</Clerk.Label>
            <Clerk.Input type="email" placeholder="email@example.com" className="w-[650px] p-2 border border-gray-300 rounded-md bg-[#FFFFFF]"/>
            <Clerk.FieldError />
          </Clerk.Field>

          <Clerk.Field name="password" className = "flex flex-col">
            <Clerk.Label>Password*</Clerk.Label>
            <Clerk.Input type="text" className="w-[650px] p-2 border border-gray-300 rounded-md bg-[#FFFFFF]"/>
            <Clerk.FieldError />
          </Clerk.Field>

          <SignIn.Action submit className="w-[650px] bg-[#037C57] text-white py-2 rounded-lg hover:bg-[#026445] mb-1">
            Log In
          </SignIn.Action>

          <SignIn.Action navigate="forgot-password">
            <Link href="/forgot-password" className = "underline">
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
