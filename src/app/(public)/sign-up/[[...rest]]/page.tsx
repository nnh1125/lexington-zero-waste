'use client'

// Import pre-built clerk components
import bgImage from './background.png';
import * as Clerk from '@clerk/elements/common'
import * as SignUp from '@clerk/elements/sign-up'
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

// Import routing component for log in link
import Link from 'next/link';

// Import stated variables and eye icon for password visibility and others
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Page() {

    // Stated variables for some forms
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [contactMethod, setContactMethod] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Handle password change for confirm password functionality
    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (confirmPassword && e.target.value !== confirmPassword) {
      setPasswordError("Passwords do not match");
    } else {
      setPasswordError("");
    }
  }

  // Handle confirmed password change for confirm password functionality
  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value);
    if (password && e.target.value !== password) {
      setPasswordError("Passwords do not match");
    } else {
      setPasswordError("");
    }
  }

  // Flips visibility of password and confirm password fields
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Checks if form is ready to submit
  const isFormValid = () => {
        return (
            name.trim() !== "" &&
            email.trim() !== "" &&
            password.trim() !== "" &&
            confirmPassword.trim() !== "" &&
            password === confirmPassword &&
            passwordError === ""
        );
    };


    return (
        // Wraps entire page in flex column
        <div className="flex flex-col justify-between min-h-screen bg-[#FFF9EB] text-[#08455A]">
            
            {/* Styled header */}
            <header className="bg-[#08455A] text-white p-4 font-semibold text-xl">
                LexWareShare
            </header>
            {/* Wraps forms in flex column */}
            <div className="flex flex-col items-center mt-8 mb-8 gap-4">
                
                {/* Create An Account heading */}
                <h1 className="text-2xl text-[#08455A] text-center mb-1 font-display text-[60px]">
                    Create An Account
                </h1>
                
                {/* Log in message */}
                <p className="text-center text-[#08455A] mt-0 text-[25px] font-sans">
                    Already have an account? {' '}
                    {/* Link to log in page */}
                    <Link href="/sign-in" className="underline text-[25px] font-sans">
                        Log in
                    </Link>
                </p>

                {/* Authentication context */}
                <ClerkProvider>
                    {/* Initializes sign up flow */}
                    <SignUp.Root>
                        {/* Defines first step of sign up process*/}
                        <SignUp.Step name="start">
                        {/* Wraps all fields in centered flex column */}
                            <div className="flex flex-col gap-4 w-full items-center">

                                {/* Name field */}
                                <Clerk.Field
                                    name="firstName"
                                    className = "font-display text-black text-[20px]">
                                    <div>
                                        <Clerk.Label>
                                            Name<span className="text-[#FF4D3D]">*</span>
                                        </Clerk.Label>
                                    </div>
                                    <Clerk.Input
                                        type="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"
                                        />
                                </Clerk.Field>

                                {/* Email field */}
                                <Clerk.Field
                                    name="identifier"
                                    className = "font-display text-black text-[20px]">
                                    <div className = "flex flex-col">
                                        <Clerk.Label>
                                                Email Address<span className="text-[#FF4D3D]">*</span>
                                        </Clerk.Label>
                                        <Clerk.Input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                                    </div>
                                </Clerk.Field>

                                {/* Phone number field */}
                                <Clerk.Field
                                    name="phoneNumber"
                                    className = "font-display text-black text-[20px]">
                                    <Clerk.Label className = "flex flex-col">
                                        Phone Number
                                    </Clerk.Label>
                                    <Clerk.Input
                                        type="tel"
                                        className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"
                                        />
                                </Clerk.Field>

                                {/* Preferred method of contact field */}
                                <Clerk.Field
                                    name="preferredMethodOfContact"
                                    className="text-nav font-display">
                                    <Clerk.Label className = "text-black text-[20px] flex flex-col">
                                        Preferred Method of Contact
                                    </Clerk.Label>
                                    <select // Dropdown menu
                                        value={contactMethod}
                                        className="p-2 height-[50px] border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] w-[650px] text-[18px]"
                                        onChange={(e) => setContactMethod(e.target.value)}>
                                        <option value="">Select</option> {/* Set to select by defaukt*/}
                                        {/* Other choices */}
                                        <option value="email">Email</option>
                                        <option value="phone">Phone</option>
                                    </select>
                                </Clerk.Field>

                                {/* City of residence field */}
                                <Clerk.Field
                                    name="city"
                                    className="text-nav font-display text-black text-[20px] flex flex-col">
                                    <Clerk.Label className = "font-display text-black text-[20px] flex flex-col">
                                        City of Residence
                                    </Clerk.Label>
                                    <Clerk.Input
                                        type="text"
                                        name="city"
                                        className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF]"
                                    />
                                </Clerk.Field>

                                {/* Wrap state and zipcode in a flex box for side by side format */}
                                <div className = "flex w-[650px] gap-[50px]">
                                    {/* State field */}
                                    <Clerk.Field
                                        name="state"
                                        className="text-nav font-display">
                                            <Clerk.Label className = "text-black text-[20px] flex flex-col">
                                                State
                                            </Clerk.Label>
                                            <Clerk.Input
                                                type="text"
                                                name="state"
                                                className="text-[18px] p-2 w-[300px] h-[50px] border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF]"
                                            />
                                    </Clerk.Field>
                                    {/* Zipcode field */}
                                    <Clerk.Field
                                        name="zipcode"
                                        className="text-nav font-display">
                                            <Clerk.Label className = "text-black text-[20px] flex flex-col">
                                                Zipcode
                                            </Clerk.Label>
                                            <Clerk.Input
                                                type="number"
                                                name="zipcode"
                                                className="text-[18px] p-2 w-[300px] h-[50px] border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF]"
                                            />
                                    </Clerk.Field>
                                </div>

                                {/* Organization name field */}
                                <Clerk.Field
                                    name="organizationName"
                                    className="text-nav font-display">
                                    <Clerk.Label className = "text-black text-[20px] flex flex-col">
                                        Organization Name
                                    </Clerk.Label>
                                    <input 
                                        type="text"
                                        name="organizationName"
                                        className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF]"
                                    />
                                <p className="font-display text-#08455A text-[20px]">
                                    Add another organization
                                </p>
                                </Clerk.Field>

                                {/* Password field */}
                                <Clerk.Field name="password" className = "font-display text-black text-[20px]">
                                    <div className = "flex flex-col">
                                        <Clerk.Label>
                                            Create Password<span className="text-[#FF4D3D]">*</span>
                                        </Clerk.Label>
                                    </div>
                                    <div className="relative w-[650px] h-[50px]">
                                        <Clerk.Input
                                            type={showPassword ? "text" : "password"} // Toggles visibility
                                            value={password}
                                            className="text-[18px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] w-full pt-[15px]"
                                            onChange={handlePasswordChange}
                                            />
                                        {/* Toggle visibility eye icon */}
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                            aria-label={showPassword ? "Hide password" : "Show password"}>
                                            {showPassword ? (
                                            <EyeOff className="w-10 h-10" fill="#037C57" stroke="#FFFFFF" strokeWidth="2"/>
                                            ) : (
                                            <Eye className="w-10 h-10" fill="#037C57" stroke="#FFFFFF" strokeWidth="2"/>
                                            )}
                                        </button>
                                    </div>
                                </Clerk.Field>

                                {/* Confirm password field */}
                                <Clerk.Field name="confirmPassord" className = "text-nav font-display flex flex-col">
                                    <Clerk.Label
                                        className = "font-display text-black text-[20px]">
                                            Confirm Password<span className="text-[#FF4D3D]">*</span>
                                    </Clerk.Label>
                                    <div className = "relative w-[650px] h-[50px]">
                                        <Clerk.Input
                                            type={showPassword ? "text" : "password"} // Toggles visibility
                                            value={confirmPassword}
                                            onChange={handleConfirmPasswordChange}
                                            className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-[#08455A] rounded-md bg-[#FFFFFF] pt-[15px]"/>
                                            {passwordError && (
                                                <p className="text-red-600 text-sm">{passwordError}</p>
                                            )}
                                        {/* Toggle visibility eye icon */}
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                            aria-label={showPassword ? "Hide password" : "Show password"}>
                                            {showPassword ? (
                                            <EyeOff className="w-10 h-10" fill="#037C57" stroke="#FFFFFF" strokeWidth="2"/>
                                            ) : (
                                            <Eye className="w-10 h-10" fill="#037C57" stroke="#FFFFFF" strokeWidth="2"/>
                                            )}
                                        </button>
                                    </div>
                                </Clerk.Field>

                                {/* Submit button */}
                                <SignUp.Action 
                                    submit 
                                    className="w-[650px] h-[60px] bg-[#037C57] text-white rounded-lg hover:bg-[#026445] text-btn font-display pt-[5px]"
                                    style={{ boxShadow: "4px 4px 0px 0px #08455A" }}
                                    disabled={!isFormValid()}
                                    >
                                    Create My Account
                                </SignUp.Action>
                                {/* Captcha placeholder */}
                                <div id="clerk-captcha"></div>
                            </div>
                        </SignUp.Step>
                    </SignUp.Root>
                </ClerkProvider>
            </div>

            {/* Styled footer */}
            <footer className="bg-[#08455A] text-yellow-400 text-center text-sm p-4">
                © 2025 Lexington Zero Waste<br />
                <span>lexzerowaste.org | Facebook</span>
            </footer>
        </div>
    );
}