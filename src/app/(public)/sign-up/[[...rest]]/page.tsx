'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignUp from '@clerk/elements/sign-up'
import Link from 'next/link';
import { useState } from 'react';

import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

export default function Page() {

    const [contactMethod, setContactMethod] = useState("");

    return (
        <div>
            <ClerkProvider>
                <SignUp.Root>
                    <SignUp.Step name="start">
                        <Clerk.Field name="firstName" >
                            <Clerk.Label>Name</Clerk.Label>
                                <Clerk.Input type="name" placeholder="Jane Doe"/>
                        </Clerk.Field>
                        <Clerk.Field name="identifier" >
                            <Clerk.Label>Email Address*</Clerk.Label>
                                <Clerk.Input type="email" placeholder="email@example.com"/>
                        </Clerk.Field>
                        <Clerk.Field name="password" >
                            <Clerk.Label>Password*</Clerk.Label>
                                <Clerk.Input type="password"/>
                        </Clerk.Field>
                        <Clerk.Field name="phoneNumber" >
                            <Clerk.Label>Phone Number</Clerk.Label>
                                <Clerk.Input type="tel"/>
                        </Clerk.Field>
                        <label>
                            Prefered Method of Contact
                        </label>
                        <select
                            value={contactMethod}
                            onChange={(e) => setContactMethod(e.target.value)}>
                            <option value="">Select</option>
                            <option value="email">Email</option>
                            <option value="phone">Phone</option>
                        </select>

                        <Clerk.Field name="phoneNumber" >
                            <Clerk.Label>Phone Number</Clerk.Label>
                                <Clerk.Input type="tel"/>
                        </Clerk.Field>
                        <label>City of Residence</label>
                        <input 
                            type="text"
                            name="city"
                        />
                        <label>State</label>
                        <input 
                            type="text"
                            name="state"
                        />
                        <label>Zipcode</label>
                        <input 
                            type="number"
                            name="zipcode"
                        />
                    </SignUp.Step>
                </SignUp.Root>
            </ClerkProvider>
        </div>
    );
}


/*
import { SignUp } from '@clerk/nextjs'

export default function Page() {
    return (
        <SignUp>
            
        </SignUp>
        
    )
}
*/