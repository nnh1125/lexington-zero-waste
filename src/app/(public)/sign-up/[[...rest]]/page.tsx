'use client'

// Import pre-built clerk components
import * as Clerk from '@clerk/elements/common'
import * as SignUp from '@clerk/elements/sign-up'
import { useSignUp } from "@clerk/nextjs";
import bg from '../../bg_food.png'
import { useState } from "react";
import {
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

// Import routing component for log in link
import Link from 'next/link';

// Import Header component
import Header from '@/components/Header';

// Import stated variables and eye icon for password visibility and others
import viewOffIcon from '@/assets/viewOff.svg';
import viewOnIcon from '@/assets/viewOn.svg';

export default function Page() {

    // State variables for custom fields
    const [phone, setPhone] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [zipCode, setZipCode] = useState("");
    const [organizations, setOrganizations] = useState<string[]>([]);
    const [newOrg, setNewOrg] = useState("");

    
    // Password visibility and confirmation
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const { } = useSignUp();
    

    const togglePasswordVisibility = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        e?.preventDefault();
        setShowPassword(!showPassword);
    };

    const toggleConfirmPasswordVisibility = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        e?.preventDefault();
        setShowConfirmPassword(!showConfirmPassword);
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
    

    return (
        <div className="flex flex-col justify-between min-h-screen text-primary bg-contain"
        style={{ backgroundImage: `url(${bg.src})` }}
        >
            
            {/* Header matching sign-in and other pages */}
            <Header
                title="LexWareShare"
                titleColor="white"
                headerColor="#08455A"
                rightContent={
                    <SignedIn>
                        <UserButton />
                    </SignedIn>
                }
            />

            {/* Show message when already signed in */}
            <SignedIn>
                <div className="flex flex-col items-center mt-8 mb-8 gap-4">
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
                    style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}
                    >
                        <h1 className="text-2xl text-primary text-center mb-4 font-display text-[40px]">
                            You&apos;re already signed in!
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

                                    {/* Wrap state and zipCode in a flex box for side by side format */}
                                    <div className="flex w-[650px] gap-[50px]">
                                        {/* State field - CUSTOM */}
                                        <div className="text-black text-nav font-display flex-1 relative">
                                            <label className="text-[20px] flex flex-col">State</label>
                                            <select
                                                value={state}
                                                className="bg-white text-black border-[2px] border-primary p-2 pr-10 h-[50px] rounded-md w-full text-[18px] pt-[15px] cursor-pointer appearance-none"
                                                onChange={(e) => setState(e.target.value)}>
                                                <option value="">Select</option>
                                                <option value="AL">AL</option>
                                                <option value="AK">AK</option>
                                                <option value="AZ">AZ</option>
                                                <option value="AR">AR</option>
                                                <option value="CA">CA</option>
                                                <option value="CO">CO</option>
                                                <option value="CT">CT</option>
                                                <option value="DE">DE</option>
                                                <option value="FL">FL</option>
                                                <option value="GA">GA</option>
                                                <option value="HI">HI</option>
                                                <option value="ID">ID</option>
                                                <option value="IL">IL</option>
                                                <option value="IN">IN</option>
                                                <option value="IA">IA</option>
                                                <option value="KS">KS</option>
                                                <option value="KY">KY</option>
                                                <option value="LA">LA</option>
                                                <option value="ME">ME</option>
                                                <option value="MD">MD</option>
                                                <option value="MA">MA</option>
                                                <option value="MI">MI</option>
                                                <option value="MN">MN</option>
                                                <option value="MS">MS</option>
                                                <option value="MO">MO</option>
                                                <option value="MT">MT</option>
                                                <option value="NE">NE</option>
                                                <option value="NV">NV</option>
                                                <option value="NH">NH</option>
                                                <option value="NJ">NJ</option>
                                                <option value="NM">NM</option>
                                                <option value="NY">NY</option>
                                                <option value="NC">NC</option>
                                                <option value="ND">ND</option>
                                                <option value="OH">OH</option>
                                                <option value="OK">OK</option>
                                                <option value="OR">OR</option>
                                                <option value="PA">PA</option>
                                                <option value="RI">RI</option>
                                                <option value="SC">SC</option>
                                                <option value="SD">SD</option>
                                                <option value="TN">TN</option>
                                                <option value="TX">TX</option>
                                                <option value="UT">UT</option>
                                                <option value="VT">VT</option>
                                                <option value="VA">VA</option>
                                                <option value="WA">WA</option>
                                                <option value="WV">WV</option>
                                                <option value="WI">WI</option>
                                                <option value="WY">WY</option>
                                            </select>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" className="absolute right-3 top-[42px] pointer-events-none">
                                                <path d="M19 9L12 16L5 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </div>
                                        {/* Zipcode field - CUSTOM */}
                                        <div className="text-black text-nav font-display flex-1">
                                            <label className="text-[20px] flex flex-col">Zipcode</label>
                                            <input
                                                type="text"
                                                value={zipCode}
                                                onChange={(e) => setZipCode(e.target.value)}
                                                className="text-[18px] p-2 w-full h-[50px] border-[2px] border-primary rounded-md pt-[15px]"
                                            />
                                        </div>
                                    </div>

                                    {/* Organization name field - CUSTOM */}
                                    {/* <div className="text-nav font-display text-black w-[650px]">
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
                                    </div> */}

                                    {/* Organization list field - CUSTOM ARRAY */}
                                    <div className="text-nav font-display text-black w-[650px]">
                                    <label className="text-[20px] flex flex-col">Organizations</label>

                                    {/* Input for adding organizations */}
                                    <div className="flex gap-2 mt-1">
                                        <input
                                        type="text"
                                        value={newOrg}
                                        onChange={(e) => setNewOrg(e.target.value)}
                                        className="text-[18px] w-full h-[50px] p-2 border-[2px] border-primary rounded-md pt-[15px]"
                                        />
                                        <button
                                        type="button"
                                        className="bg-secondary text-surface px-4 rounded-lg text-[15px] hover:bg-[#026445]"
                                        style={{ boxShadow: "4px 4px 0px 0px var(--color-primary)" }}
                                        onClick={() => {
                                            if (newOrg.trim().length > 0) {
                                            setOrganizations([...organizations, newOrg.trim()]);
                                            setNewOrg("");
                                            }
                                        }}
                                        >
                                        Add
                                        </button>
                                    </div>

                                    {/* Display added organizations */}
                                    <ul className="mt-2">
                                        {organizations.map((org, idx) => (
                                        <li key={idx} className="text-primary text-[18px]">
                                            • {org}
                                        </li>
                                        ))}
                                    </ul>
                                    </div>


                                    {/* Password field - CLERK MANAGED */}
                                    <Clerk.Field name="password" className="font-display text-black text-[20px] w-[650px]">
                                        <Clerk.Label>
                                            Create Password<span className="text-danger">*</span>
                                        </Clerk.Label>
                                        <div className="flex border-[2px] border-primary rounded-md overflow-hidden">
                                            <Clerk.Input
                                                type={showPassword ? "text" : "password"}
                                                className="text-[18px] h-[50px] p-2 flex-1 min-w-0 border-0 rounded-none pt-[15px] focus:ring-0 focus:outline-none"
                                                required
                                            />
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
                                        <Clerk.FieldError />
                                    </Clerk.Field>

                                    {/* Confirm password field - CUSTOM */}
                                    <div className="text-nav font-display text-black w-[650px]">
                                        <label className="font-display text-black text-[20px]">
                                            Confirm Password<span className="text-danger">*</span>
                                        </label>
                                        <div className="flex border-[2px] border-primary rounded-md overflow-hidden">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={handleConfirmPasswordChange}
                                                className="text-[18px] flex-1 min-w-0 h-[50px] p-2 border-0 rounded-none pt-[15px] focus:ring-0 focus:outline-none"
                                                required
                                            />
                                            <button
                                                type="button"
                                                tabIndex={0}
                                                onClick={toggleConfirmPasswordVisibility}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="flex-shrink-0 relative z-[9999] w-14 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100/50 cursor-pointer outline-none focus:outline-none"
                                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                                style={{ pointerEvents: 'auto' }}
                                            >
                                                <img src={showConfirmPassword ? viewOnIcon.src : viewOffIcon.src} alt="" className="w-10 h-10 pointer-events-none" />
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
                                        onClick={() => {
                                            // Store data in sessionStorage when user clicks Continue
                                            sessionStorage.setItem('signupData', JSON.stringify({
                                                phone,
                                                city,
                                                state,
                                                zipCode,
                                                organizations
                                            }));
                                        }}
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
