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


    const { signUp, isLoaded, setActive } = useSignUp();
    const router = useRouter();
    
    // Add a ref to track if we've already synced
    const [hasSynced, setHasSynced] = useState(false);

    

    // Save custom fields to Clerk's unsafeMetadata when form is submitted
    const handleFormSubmit = async () => {
        if (!signUp || !isLoaded) return;
    
        const passwordField = document.querySelector('input[name="password"]') as HTMLInputElement;
        if (passwordField && passwordField.value !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }
    
        // Optionally update unsafeMetadata here
        try {
            await signUp.update({
                unsafeMetadata: { phone, city, state, zipcode, organizationName }
            });
        } catch (error) {
            console.error('Error updating metadata:', error);
        }
    
        // Mark form as submitted
        setFormSubmitted(true);
    };
    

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

    // Watch for sign-up completion and sync to backend
    // useEffect(() => {
    //     const syncUserToBackend = async () => {
    //         // Check if signup is complete and we haven't synced yet
    //         if (!signUp || signUp.status !== "complete" || !signUp.createdUserId || hasSynced) {
    //             console.log("Signup not complete / issue with signup/sync");
    //             return;
    //         }

    //         console.log("Verification complete! Starting backend sync...");
    //         setHasSynced(true); // Prevent duplicate syncs
            

    //         try {
    //             // Get custom fields from unsafeMetadata
    //             try {
    //                 // Store custom fields in Clerk's unsafeMetadata
    //                 await signUp.update({
    //                     unsafeMetadata: {
    //                         phone,
    //                         city,
    //                         state,
    //                         zipcode,
    //                         organizationName
    //                     }
    //                 });
    //             } catch (error) {
    //                 console.error('Error updating metadata:', error);
    //             }
    //             const metadata = signUp.unsafeMetadata as {
    //                 phone?: string;
    //                 city?: string;
    //                 state?: string;
    //                 zipcode?: string;
    //                 organizationName?: string;
    //             };

    //             const userData = {
    //                 clerkId: signUp.createdUserId,
    //                 email: signUp.emailAddress || '',
    //                 name: signUp.firstName || '',
    //                 phone: metadata.phone || undefined,
    //                 city: metadata.city || undefined,
    //                 role: undefined
    //             };

    //             console.log('Sending user data to backend:', userData);

    //             const response = await fetch('http://localhost:3000/api/users', {
    //                 method: 'POST',
    //                 headers: { 'Content-Type': 'application/json' },
    //                 body: JSON.stringify(userData)
    //             });

    //             if (!response.ok) {
    //                 const errorData = await response.json();
    //                 console.error('Backend error:', errorData);
    //                 throw new Error(`Backend sync failed: ${response.status} - ${errorData.error}`);
    //             }

    //             const result = await response.json();
    //             console.log('User successfully synced to backend:', result);

    //             // Clerk Elements handles setActive automatically, just redirect
    //             router.push('/page.tsx');

    //         } catch (error) {
    //             console.error('Error syncing user to backend:', error);
    //             alert('Account created in Clerk but there was an error saving to our database. Please contact support.');
                
    //             // Still redirect even if backend sync fails
    //             router.push('/page.tsx');
    //         }
    //     };

    //     // syncUserToBackend();

    //     if (isLoaded) {
    //         console.log("HELLOOOOOOOOOOOO");
    //         syncUserToBackend();
    //     }
    // }, [signUp?.status, signUp?.createdUserId, isLoaded, hasSynced]);

    useEffect(() => {
        const syncUserToBackend = async () => {
            if (!signUp || signUp.status !== "complete" || !signUp.createdUserId || hasSynced) {
                return;
            }
    
            console.log("Form submitted! Syncing to backend...");
            setHasSynced(true);
    
            const metadata = signUp.unsafeMetadata || {};
            console.log("PHONE: ");
            console.log(metadata.phone);
            const userData = {
                clerkId: signUp.createdUserId,
                email: signUp.emailAddress,
                name: signUp.firstName,
                phone: metadata.phone,
                city: metadata.city,
                role: 'borrower'
            };
    
            try {
                const response = await fetch('http://localhost:3000/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });
    
                if (!response.ok) throw new Error("Backend sync failed");
    
                console.log("User successfully synced:", await response.json());
                router.push('/dashboard');
            } catch (error) {
                console.error(error);
                alert('Account created in Clerk but there was an error saving to our database.');
                router.push('/dashboard');
            }
        };
    
        if (formSubmitted) {
            console.log("sync user to backend")
            syncUserToBackend();
        }
    }, [formSubmitted, signUp, hasSynced, router]);
    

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
                                        onClick={handleFormSubmit}
                                        className="w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
                                        style={{ boxShadow: "4px 4px 0px 0px var(--color-primary)" }}
                                    >
                                        Continue
                                    </SignUp.Action>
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
// 'use client'

// // Import pre-built clerk components
// import * as Clerk from '@clerk/elements/common'
// import * as SignUp from '@clerk/elements/sign-up'
// import { useSignUp } from "@clerk/nextjs";
// import bg from '../../bg_food.png'
// import { useRouter } from 'next/navigation'
// import { useEffect } from "react";
// import {
//   ClerkProvider,
//   SignInButton,
//   SignUpButton,
//   SignedIn,
//   SignedOut,
//   UserButton,
// } from '@clerk/nextjs'

// // Import routing component for log in link
// import Link from 'next/link';

// // Import stated variables and eye icon for password visibility and others
// import { useState } from 'react';
// import { Eye, EyeOff } from 'lucide-react';

// export default function Page() {

//     // Stated variables for some forms
//     const [name, setName] = useState("");
//     const [email, setEmail] = useState("");
//     const [contactMethod, setContactMethod] = useState("");
//     const [state, setState] = useState("");
//     const [password, setPassword] = useState("");
//     const [confirmPassword, setConfirmPassword] = useState("");
//     const [passwordError, setPasswordError] = useState("");
//     const [showPassword, setShowPassword] = useState(false);

//     // Handle password change for confirm password functionality
//     const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setPassword(e.target.value);
//     if (confirmPassword && e.target.value !== confirmPassword) {
//       setPasswordError("Passwords do not match");
//     } else {
//       setPasswordError("");
//     }
//   }

//   // Handle confirmed password change for confirm password functionality
//   const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setConfirmPassword(e.target.value);
//     if (password && e.target.value !== password) {
//       setPasswordError("Passwords do not match");
//     } else {
//       setPasswordError("");
//     }
//   }

//   // Flips visibility of password and confirm password fields
//   const togglePasswordVisibility = () => {
//     setShowPassword(!showPassword);
//   };

//   const handleSubmit = () => {
//       alert("Sign up button clicked");
//     };

//     const { signUp, isLoaded, setActive } = useSignUp();
//     const router = useRouter();

//     // Monitor sign-up completion and sync with your backend
//     useEffect(() => {
//         const syncUserToBackend = async () => {
//             if (!signUp || signUp.status !== "complete" || !signUp.createdUserId) {
//                 return;
//             }

//             if (!setActive) {
//                 console.error('setActive is not available');
//                 return;
//             }

//             try {
//                 const userData = {
//                     clerkId: signUp.createdUserId,
//                     email: signUp.emailAddress?.toString() || email,
//                     name: signUp.firstName || name,
//                     phone: phone || undefined,
//                     city: city || undefined,
//                     role: undefined
//                 };

//                 console.log('Sending user data to backend:', userData);

//                 const response = await fetch('http://localhost:3000/api/users', {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json' },
//                     body: JSON.stringify(userData)
//                 });

//                 if (!response.ok) {
//                     const errorData = await response.json();
//                     console.error('Backend error:', errorData);
//                     throw new Error(`Backend sync failed: ${response.status} - ${errorData.error}`);
//                 }

//                 const result = await response.json();
//                 console.log('User successfully synced to backend:', result);

//                 await setActive({ session: signUp.createdSessionId });

//                 router.push('/dashboard');

//             } catch (error) {
//                 console.error('Error syncing user to backend:', error);
//                 alert('Account created but there was an error saving your information. Please contact support.');
//             }
//         };

//         if (isLoaded) {
//             syncUserToBackend();
//         }
//     }, [signUp?.status, signUp?.createdUserId, isLoaded]); // REMOVED setActive from here


//     return (
//         // Wraps entire page in flex column
//         <div className="flex flex-col justify-between min-h-screen text-primary bg-contain"
//         style={{ backgroundImage: `url(${bg.src})` }}
//         >
            
//             {/* Styled header */}
//                 <header className="bg-primary text-white p-4 font-semibold text-xl">
//                     LexWareShare
//                 </header>

//                 {/* Wraps forms in flex column */}
//                 <div className="flex flex-col items-center mt-8 mb-8 gap-4">

//                     {/* Box */}
//                     <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
//                     style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
//                     >
                    
//                     {/* Create An Account heading */}
//                     <h1 className="text-2xl text-primary text-center mb-1 font-display text-[60px]">
//                         Create An Account
//                     </h1>
                    
//                     {/* Log in message */}
//                     <p className="text-center text-primary mt-0 text-[23px] pb-[20px] font-sans">
//                         Already have an account? {' '}
//                         {/* Link to log in page */}
//                         <Link href="/sign-in" className="underline text-[25px] font-sans">
//                             Log in
//                         </Link>
//                     </p>

//                         {/* Initializes sign up flow */}
//                         <SignUp.Root

//                         >

//                             {/* Defines first step of sign up process*/}
//                             <SignUp.Step name="start">
//                             {/* Wraps all fields in centered flex column */}
//                                 <div className="flex flex-col gap-4 w-full items-center">

//                                     {/* Name field */}
//                                     <Clerk.Field
//                                         name="firstName"
//                                         className = "font-display text-black text-[20px]">
//                                         <div>
//                                             <Clerk.Label>
//                                                 Name<span className="text-danger">*</span>
//                                             </Clerk.Label>
//                                         </div>
//                                         <Clerk.Input
//                                             type="name"
//                                             value={name}
//                                             onChange={(e) => setName(e.target.value)}
//                                             className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                             required
//                                             />
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Email field */}
//                                     <Clerk.Field
//                                         name="emailAddress"
//                                         className = "font-display text-black text-[20px]">
//                                         <div className = "flex flex-col">
//                                             <Clerk.Label>
//                                                     Email Address<span className="text-danger">*</span>
//                                             </Clerk.Label>
//                                             <Clerk.Input
//                                                 type="email"
//                                                 value={email}
//                                                 onChange={(e) => setEmail(e.target.value)}
//                                                 className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                                 required/>
//                                         </div>
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Phone number field */}
//                                     <Clerk.Field
//                                         name="phoneNumber"
//                                         className = "font-display text-black text-[20px]">
//                                         <Clerk.Label className = "flex flex-col">
//                                             Phone Number
//                                         </Clerk.Label>
//                                         <Clerk.Input
//                                             type="tel"
//                                             className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                             />
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Preferred method of contact field */}
//                                     <Clerk.Field
//                                         name="preferredMethodOfContact"
//                                         className="text-nav font-display text-black">
//                                         <Clerk.Label className = "text-[20px] flex flex-col">
//                                             Preferred Method of Contact
//                                         </Clerk.Label>
//                                         <select // Dropdown menu
//                                             value={contactMethod}
//                                             className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                             onChange={(e) => setContactMethod(e.target.value)}>
//                                             <option value="">Select</option> {/* Set to select by defaukt*/}
//                                             {/* Other choices */}
//                                             <option value="email">Email</option>
//                                             <option value="phone">Phone</option>
//                                         </select>
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* City of residence field */}
//                                     <Clerk.Field
//                                         name="city"
//                                         className="text-nav font-display text-black text-[20px] flex flex-col">
//                                         <Clerk.Label className = "font-display text-black text-[20px] flex flex-col">
//                                             City of Residence
//                                         </Clerk.Label>
//                                         <Clerk.Input
//                                             type="text"
//                                             name="city"
//                                             className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                         />
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Wrap state and zipcode in a flex box for side by side format */}
//                                     <div className = "flex w-[650px] gap-[50px]">
//                                         {/* State field */}
//                                         <Clerk.Field
//                                             name="state"
//                                             className="text-black text-nav font-display">
//                                                 <Clerk.Label className = "text-[20px] flex flex-col">
//                                                     State
//                                                 </Clerk.Label>
//                                                 <select
//                                                     value={state}
//                                                     className="p-2 h-[50px] border-[2px] border-primary rounded-md w-[300px] text-[18px] pt-[15px]"
//                                                     onChange={(e) => setState(e.target.value)}>
//                                                     <option value="">Select</option> {/* Set to select by defaukt*/}
//                                                     {/* Other choices */}
//                                                     <option value="MA">MA</option>
//                                                 </select>
//                                             <Clerk.FieldError />
//                                         </Clerk.Field>
//                                         {/* Zipcode field */}
//                                         <Clerk.Field
//                                             name="zipcode"
//                                             className="text-black text-nav font-display">
//                                                 <Clerk.Label className = "text-[20px] flex flex-col">
//                                                     Zipcode
//                                                 </Clerk.Label>
//                                                 <Clerk.Input
//                                                     type="text"
//                                                     name="zipcode"
//                                                     className="text-[18px] p-2 w-[300px] h-[50px] border-[2px] border-primary rounded-md pt-[15px]"
//                                                 />
//                                             <Clerk.FieldError />
//                                         </Clerk.Field>
//                                     </div>

//                                     {/* Organization name field */}
//                                     <Clerk.Field
//                                         name="organizationName"
//                                         className="text-nav font-display text-black">
//                                         <Clerk.Label className = "text-[20px] flex flex-col">
//                                             Organization Name
//                                         </Clerk.Label>
//                                         <input 
//                                             type="text"
//                                             name="organizationName"
//                                             className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                         />
//                                     <p className="font-display text-primary text-[20px]">
//                                         Add another organization
//                                     </p>
//                                     <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Password field */}
//                                     <Clerk.Field name="password" className = "font-display text-black text-[20px]">
//                                         <div className = "flex flex-col">
//                                             <Clerk.Label>
//                                                 Create Password<span className="text-danger">*</span>
//                                             </Clerk.Label>
//                                         </div>
//                                         <div className="relative w-[650px] h-[50px]">
//                                             <Clerk.Input
//                                                 type={showPassword ? "text" : "password"} // Toggles visibility
//                                                 value={password}
//                                                 className="text-[18px] h-[50px] p-2 border-[2px] border-primary rounded-md w-full pt-[15px]"
//                                                 onChange={handlePasswordChange}
//                                                 required
//                                                 />
//                                             {/* Toggle visibility eye icon */}
//                                             <button
//                                                 type="button"
//                                                 onClick={togglePasswordVisibility}
//                                                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
//                                                 aria-label={showPassword ? "Hide password" : "Show password"}>
//                                                 {showPassword ? (
//                                                 <EyeOff 
//                                                     className="w-10 h-10"
//                                                     fill="var(--secondary-1)"
//                                                     stroke="white"
//                                                     strokeWidth="2"/>
//                                                 ) : (
//                                                 <Eye
//                                                     className="w-10 h-10"
//                                                     fill="var(--secondary-1)"
//                                                     stroke="white"
//                                                     strokeWidth="2"/>
//                                                 )}
//                                             </button>
//                                         </div>
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Confirm password field */}
//                                     <Clerk.Field name="confirmPassword" className = "text-nav font-display flex flex-col">
//                                         <Clerk.Label
//                                             className = "font-display text-black text-[20px]">
//                                                 Confirm Password<span className="text-danger">*</span>
//                                         </Clerk.Label>
//                                         <div className = "relative w-[650px] h-[50px]">
//                                             <Clerk.Input
//                                                 type={showPassword ? "text" : "password"} // Toggles visibility
//                                                 value={confirmPassword}
//                                                 onChange={handleConfirmPasswordChange}
//                                                 className="text-[18px] w-[650px] h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
//                                                 required/>
//                                                 <Clerk.FieldError />
//                                                 {passwordError && (
//                                                     <p className="text-red-600 text-sm">{passwordError}</p>
//                                                 )}
//                                             {/* Toggle visibility eye icon */}
//                                             <button
//                                                 type="button"
//                                                 onClick={togglePasswordVisibility}
//                                                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
//                                                 aria-label={showPassword ? "Hide password" : "Show password"}>
//                                                 {showPassword ? (
//                                                 <EyeOff
//                                                     className="w-10 h-10"
//                                                     fill="var(--secondary-1)"
//                                                     stroke="white"
//                                                     strokeWidth="2"/>
//                                                 ) : (
//                                                 <Eye
//                                                     className="w-10 h-10"
//                                                     fill="var(--secondary-1)"
//                                                     stroke="white"
//                                                     strokeWidth="2"/>
//                                                 )}
//                                             </button>
//                                         </div>
//                                         <Clerk.FieldError />
//                                     </Clerk.Field>

//                                     {/* Submit button */}
//                                     <SignUp.Action 
//                                         submit 
//                                         className="w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px]"
//                                         style={{ boxShadow: "4px 4px 0px 0px var(--color-primary)" }}
//                                         // onClick={signup}
//                                         >
//                                         Create My Account
//                                     </SignUp.Action>
//                                     {/* Captcha placeholder */}
//                                     <div id="clerk-captcha"></div>
//                                 </div>
//                             </SignUp.Step>
//                         </SignUp.Root>
//                 </div>
//             </div>

//             {/* Styled footer */}
//             <footer className="bg-primary text-yellow-400 text-center text-sm p-4">
//                 © 2025 Lexington Zero Waste<br />
//                 <span>lexzerowaste.org | Facebook</span>
//             </footer>
//         </div>
//     );
// }