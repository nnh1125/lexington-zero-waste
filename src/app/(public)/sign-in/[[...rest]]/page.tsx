import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return (
    <div className="flex justify-center items-center min-h-screen bg-[#FFF9EB]">
      <SignIn
        appearance={{
          elements: {
            formButtonPrimary: 'bg-[#037C57] hover:bg-[#026445] text-sm text-white',
          },
          /*
          localization={
            formFieldLabel__emailAddress: "Work Email",
            formFieldLabel__password: "Your Password",
            formButtonPrimary: "Sign In",
            footerActionText: "Don't have an account?",
            footerActionLink: "Sign up here",
          },
          */
        }}
      />
    </div>
  );
}
