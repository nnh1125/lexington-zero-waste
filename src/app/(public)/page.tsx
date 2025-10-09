import CreateAccountButton from "./_components/CreateAccountButton";
import LoginButton from "./_components/LoginButton";
import HomeInfoSection from "./_components/HomeInfoSection";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main style={{ padding: "2rem", maxWidth: 960, margin: "0 auto" }}>

    <CreateAccountButton />
    <LoginButton />
    <HomeInfoSection />
     <Link href="/create-account">
      Create An Account
    </Link>

    </main>
  );
}
