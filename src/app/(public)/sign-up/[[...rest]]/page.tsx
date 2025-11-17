'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignUp from '@clerk/elements/sign-up'
import { useSignUp } from "@clerk/nextjs";
import bg from '../../bg_food.png'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from "react";
import {
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

// Import routing component for log in link
import Link from 'next/link';

// Import stated variables and eye icon for password visibility and others
import { Eye, EyeOff } from 'lucide-react';

export default function Page() {

    // State variables for custom fields
    const [phone, setPhone] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [zipcode, setZipcode] = useState("");
    const [organizationName, setOrganizationName] = useState("");
    
    // Password visibility and confirmation
    const [showPassword, setShowPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [formSubmitted, setFormSubmitted] = useState(false);
    const [formVerified, setFormVerified] = useState(false);


    const { signUp, isLoaded, setActive } = useSignUp();
    const router = useRouter();
    
    // Add a ref to track if we've already synced
    const [hasSynced, setHasSynced] = useState(false);

    

    // Save custom fields to Clerk's unsafeMetadata when form is submitted
    // const handleFormSubmit = async () => {
    //     if (!signUp || !isLoaded) return;
    
    //     const passwordField = document.querySelector('input[name="password"]') as HTMLInputElement;
    //     if (passwordField && passwordField.value !== confirmPassword) {
    //         setPasswordError("Passwords do not match");
    //         return;
    //     }
    
    //     // Optionally update unsafeMetadata here
    //     try {
    //         await signUp.update({
    //             unsafeMetadata: { phone, city, state, zipcode, organizationName }
    //         });
    //     } catch (error) {
    //         console.error('Error updating metadata:', error);
    //     }
    
    //     // Mark form as submitted
    //     setFormSubmitted(true);
    // };

    // const handleFormSubmit = async (e: React.FormEvent) => {
    //     e.preventDefault(); // prevent default form submission
      
    //     if (!signUp || !isLoaded) return;
      
    //     const passwordField = document.querySelector('input[name="password"]') as HTMLInputElement;
    //     if (!passwordField || passwordField.value !== confirmPassword) {
    //       setPasswordError("Passwords do not match");
    //       return;
    //     }
      
    //     try {
    //       // 1. Create the user
    //       await signUp.create({
    //         password: passwordField.value,
    //         emailAddress: (document.querySelector('input[name="emailAddress"]') as HTMLInputElement).value,
    //         firstName: (document.querySelector('input[name="firstName"]') as HTMLInputElement).value,
    //         unsafeMetadata: { phone, city, state, zipcode, organizationName },
    //       });

    //       console.log()
      
    //       // 2. Log in the new user
    //       await setActive({ session: signUp.createdSessionId });
      
    //       // 3. Redirect
    //       router.push('/src/app/(private)/user/page.tsx');
    //     } catch (err) {
    //       console.error(err);
    //       alert('Signup failed');
    //     }
    //   };
      
    

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setConfirmPassword(e.target.value);
        const passwordField = document.querySelector('input[name="password"]') as HTMLInputElement;
        if (passwordField && passwordField.value !== e.target.value) {
            setPasswordError("Passwords do not match");
        } else {
            setPasswordError("");
        }
    };

    // useEffect(() => {
    //     if (!signUp || !isLoaded) return;
    
    //     // When the user has completed sign up and email is verified
    //     if (signUp.status === "complete" && !formVerified) {
    //         setFormVerified(true);
    //         console.log("Form verified! Ready to sync backend.");
    //     }
    // }, [signUp?.status, isLoaded, formVerified]);

    
    // useEffect(() => {
    //     if (!signUp || !isLoaded) return;
    //     console.log("in useffect:");
    //     console.log(signUp.status);
    //     console.log(hasSynced);
    //     if (signUp.status === "complete" && !hasSynced) {
    //         console.log("Sign up complete! Syncing backend...");
    //         syncUserToBackend();
    //     }
    // }, [signUp?.status, isLoaded, hasSynced]);
    
    // const syncUserToBackend = async () => {
    //     console.log("Syncing user to backend");
    //     if (!signUp || signUp.status !== "complete" || !signUp.createdUserId || hasSynced) {
    //         console.log(signUp);
    //         // console.log(signUp.status);
    //         // console.log(signUp.createdUserId);
    //         console.log(hasSynced);
    //         return;
    //     }

    //     console.log("Form submitted! Syncing to backend...");
    //     setHasSynced(true);

    //     const metadata = signUp.unsafeMetadata || {};
    //     console.log("PHONE: ");
    //     console.log(metadata.phone);
    //     const userData = {
    //         clerkId: signUp.createdUserId,
    //         email: signUp.emailAddress,
    //         name: signUp.firstName,
    //         phone: metadata.phone,
    //         city: metadata.city,
    //         role: 'borrower'
    //     };

    //     try {
    //         console.log(userData.clerkId);
    //         console.log(userData.email);
    //         console.log(userData.name);
    //         console.log(userData.phone);
    //         console.log(userData.city);
    //         console.log(userData.role);
    //         console.log("Will try to stringify JSON now");
    //         const response = await fetch('http://localhost:3000/api/users', {
    //             method: 'POST',
    //             headers: { 'Content-Type': 'application/json' },
    //             body: JSON.stringify(userData)
    //         });

    //         if (!response.ok) throw new Error("Backend sync failed");

    //         console.log("User successfully synced:", await response.json());
    //         // router.push('/dashboard');
    //     } catch (error) {
    //         console.error(error);
    //         alert('Account created in Clerk but there was an error saving to our database.');
    //         // router.push('/dashboard');
    //     }
    // };

    // useEffect(() => {
    //     console.log("useEffect called")
    //     const syncUserToBackend = async () => {
    //         console.log("Syncing user to backend");
    //         if (!signUp || signUp.status !== "complete" || !signUp.createdUserId || hasSynced) {
    //             console.log(signUp);
    //             // console.log(signUp.status);
    //             // console.log(signUp.createdUserId);
    //             console.log(hasSynced);
    //             return;
    //         }
    
    //         console.log("Form submitted! Syncing to backend...");
    //         setHasSynced(true);
    
    //         const metadata = signUp.unsafeMetadata || {};
    //         console.log("PHONE: ");
    //         console.log(metadata.phone);
    //         const userData = {
    //             clerkId: signUp.createdUserId,
    //             email: signUp.emailAddress,
    //             name: signUp.firstName,
    //             phone: metadata.phone,
    //             city: metadata.city,
    //             role: 'borrower'
    //         };
    
    //         try {
    //             console.log(userData.clerkId);
    //             console.log(userData.email);
    //             console.log(userData.name);
    //             console.log(userData.phone);
    //             console.log(userData.city);
    //             console.log(userData.role);
    //             console.log("Will try to stringify JSON now");
    //             const response = await fetch('http://localhost:3000/api/users', {
    //                 method: 'POST',
    //                 headers: { 'Content-Type': 'application/json' },
    //                 body: JSON.stringify(userData)
    //             });
    
    //             if (!response.ok) throw new Error("Backend sync failed");
    
    //             console.log("User successfully synced:", await response.json());
    //             router.push('/dashboard');
    //         } catch (error) {
    //             console.error(error);
    //             alert('Account created in Clerk but there was an error saving to our database.');
    //             router.push('/dashboard');
    //         }
    //     };
        
        
    //     if (formVerified && !hasSynced) {
    //         console.log("sync user to backend")
    //         syncUserToBackend();
    //     }
    // }, [formVerified, signUp, hasSynced]);
    

    return (
        <div className="flex flex-col justify-between min-h-screen text-primary bg-contain"
        style={{ backgroundImage: `url(${bg.src})` }}
        >
            
            {/* Styled header with sign out button */}
            <header className="bg-primary text-white p-4 font-semibold text-xl flex justify-between items-center">
                <span>LexWareShare</span>
                {/* Add sign out button when signed in */}
                <SignedIn>
                    <UserButton />
                </SignedIn>
            </header>

            {/* Show message when already signed in */}
            <SignedIn>
                <div className="flex flex-col items-center mt-8 mb-8 gap-4">
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
                    style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
                    >
                        <h1 className="text-2xl text-primary text-center mb-4 font-display text-[40px]">
                            You're already signed in!
                        </h1>
                        <p className="text-center text-primary text-[20px] mb-4">
                            Click your profile picture above to sign out, or
                        </p>
                        <Link 
                            href="/dashboard" 
                            className="text-primary underline text-[22px] font-sans hover:text-secondary"
                        >
                            Go to Dashboard
                        </Link>
                    </div>
                </div>
            </SignedIn>

            {/* Show form only when signed out */}
            <SignedOut>
                <div className="flex flex-col items-center mt-8 mb-8 gap-4">

                    {/* Box */}
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
                    style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
                    >
                    
                    {/* Create An Account heading */}
                    <h1 className="text-2xl text-primary text-center mb-1 font-display text-[60px]">
                        Create An Account
                    </h1>
                    
                    {/* Log in message */}
                    <p className="text-center text-primary mt-0 text-[23px] pb-[20px] font-sans">
                        Already have an account? {' '}
                        <Link href="/sign-in" className="underline text-[25px] font-sans">
                            Log in
                        </Link>
                    </p>

                        {/* Initializes sign up flow */}
                        <SignUp.Root>

                            {/* STEP 1: Initial sign-up form */}
                            <SignUp.Step name="start">
                                <div className="flex flex-col gap-4 w-full items-center">

                                    {/* Name field - CLERK MANAGED */}
                                    <Clerk.Field name="firstName" className="font-display text-black text-[20px] w-[650px]">
                                        <Clerk.Label>
                                            Name<span className="text-danger">*</span>
                                        </Clerk.Label>
                                        <Clerk.Input
                                            type="text"
                                            className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                            required
                                        />
                                        <Clerk.FieldError />
                                    </Clerk.Field>

                                    {/* Email field - CLERK MANAGED */}
                                    <Clerk.Field name="emailAddress" className="font-display text-black text-[20px] w-[650px]">
                                        <Clerk.Label>
                                            Email Address<span className="text-danger">*</span>
                                        </Clerk.Label>
                                        <Clerk.Input
                                            type="email"
                                            className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                            required
                                        />
                                        <Clerk.FieldError />
                                    </Clerk.Field>

                                    {/* Phone number field - CUSTOM (optional, unsafeMetadata) */}
                                    <div className="text-nav font-display text-black w-[650px]">
                                        <label className="text-[20px] flex flex-col">
                                            Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                        />
                                    </div>

                                    {/* City of residence field - CUSTOM */}
                                    <div className="text-nav font-display text-black text-[20px] w-[650px]">
                                        <label className="font-display text-black text-[20px] flex flex-col">
                                            City of Residence
                                        </label>
                                        <input
                                            type="text"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                        />
                                    </div>

                                    {/* Wrap state and zipcode in a flex box for side by side format */}
                                    <div className="flex w-[650px] gap-[50px]">
                                        {/* State field - CUSTOM */}
                                        <div className="text-black text-nav font-display flex-1">
                                            <label className="text-[20px] flex flex-col">State</label>
                                            <select
                                                value={state}
                                                className="p-2 h-[50px] border-[2px] border-primary rounded-md w-full text-[18px] pt-[15px]"
                                                onChange={(e) => setState(e.target.value)}>
                                                <option value="">Select</option>
                                                <option value="MA">MA</option>
                                            </select>
                                        </div>
                                        {/* Zipcode field - CUSTOM */}
                                        <div className="text-black text-nav font-display flex-1">
                                            <label className="text-[20px] flex flex-col">Zipcode</label>
                                            <input
                                                type="text"
                                                value={zipcode}
                                                onChange={(e) => setZipcode(e.target.value)}
                                                className="text-[18px] p-2 w-full h-[50px] border-[2px] border-primary rounded-md pt-[15px]"
                                            />
                                        </div>
                                    </div>

                                    {/* Organization name field - CUSTOM */}
                                    <div className="text-nav font-display text-black w-[650px]">
                                        <label className="text-[20px] flex flex-col">Organization Name</label>
                                        <input 
                                            type="text"
                                            value={organizationName}
                                            onChange={(e) => setOrganizationName(e.target.value)}
                                            className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                        />
                                        <p className="font-display text-primary text-[20px] mt-2">
                                            Add another organization
                                        </p>
                                    </div>

                                    {/* Password field - CLERK MANAGED */}
                                    <Clerk.Field name="password" className="font-display text-black text-[20px] w-[650px]">
                                        <Clerk.Label>
                                            Create Password<span className="text-danger">*</span>
                                        </Clerk.Label>
                                        <div className="relative w-full h-[50px]">
                                            <Clerk.Input
                                                type={showPassword ? "text" : "password"}
                                                className="text-[18px] h-[50px] p-2 border-[2px] border-primary rounded-md w-full pt-[15px]"
                                                required
                                            />
                                            {/* Toggle visibility eye icon */}
                                            <button
                                                type="button"
                                                onClick={togglePasswordVisibility}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                                aria-label={showPassword ? "Hide password" : "Show password"}>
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
                                        <Clerk.FieldError />
                                    </Clerk.Field>

                                    {/* Confirm password field - CUSTOM */}
                                    <div className="text-nav font-display text-black w-[650px]">
                                        <label className="font-display text-black text-[20px]">
                                            Confirm Password<span className="text-danger">*</span>
                                        </label>
                                        <div className="relative w-full h-[50px]">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={handleConfirmPasswordChange}
                                                className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                                required
                                            />
                                            {/* Toggle visibility eye icon */}
                                            <button
                                                type="button"
                                                onClick={togglePasswordVisibility}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                                aria-label={showPassword ? "Hide password" : "Show password"}>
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
                                        {passwordError && (
                                            <p className="text-red-600 text-sm mt-1">{passwordError}</p>
                                        )}
                                    </div>

                                    {/* Use actual Clerk Captcha component */}
                                    <SignUp.Captcha />

                                    {/* Submit button */}
                                    <SignUp.Action 
                                        submit 
                                        // onClick={handleFormSubmit}
                                        className="w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
                                        style={{ boxShadow: "4px 4px 0px 0px var(--color-primary)" }}
                                    >
                                        Continue
                                    </SignUp.Action>
                                    {/* 
                                    <button
                                    type="button"
                                    onClick={handleFormSubmit}
                                    className="w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
                                    >
                                    Continue
                                    </button> */}

                                </div>
                            </SignUp.Step>

                            {/* STEP 2: Email verification with Strategy wrapper */}
                            <SignUp.Step name="verifications">
                                <SignUp.Strategy name="email_code">
                                    <div className="flex flex-col gap-4 w-full items-center">
                                        <h2 className="text-2xl font-display text-primary text-center">
                                            Verify your email
                                        </h2>
                                        <p className="text-center text-primary text-[18px]">
                                            We sent a verification code to your email address
                                        </p>

                                        <Clerk.Field name="code" className="ml-[10px] font-display text-black text-[20px]">
                                            <Clerk.Label>
                                                Verification Code<span className="text-danger">*</span>
                                            </Clerk.Label>
                                            <Clerk.Input
                                                type="text"
                                                className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                                required
                                            />
                                            <Clerk.FieldError />
                                        </Clerk.Field>

                                        {/* No onClick handler - let Clerk handle verification */}
                                        <SignUp.Action
                                            submit
                                            className="w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
                                            style={{ boxShadow: "4px 4px 0px 0px var(--color-primary)" }}
                                            
                                        >
                                            Verify Email
                                        </SignUp.Action>

                                        <SignUp.Action
                                            resend
                                            className="text-primary underline text-[18px] font-display"
                                            fallback={({ resendableAfter }) => (
                                                <p className="text-gray-500 text-[16px]">
                                                    Resend code in {resendableAfter} seconds
                                                </p>
                                            )}
                                        >
                                            Resend Code
                                        </SignUp.Action>
                                    </div>
                                </SignUp.Strategy>
                            </SignUp.Step>
                        </SignUp.Root>
                    </div>
                </div>
            </SignedOut>

            {/* Styled footer */}
            <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
                © 2025 Lexington Zero Waste<br />
                <span>lexzerowaste.org | Facebook</span>
            </footer>
        </div>
    );
}
