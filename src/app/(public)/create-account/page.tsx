import CreateAccountForm from "./_components/CreateAccountForm";

export default function CreateAccountPage() {
  return (
    <main style={{ padding: "2rem", maxWidth: 640, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 12 }}>Create Your Account</h1>
      <p style={{ marginBottom: 24 }}>
        Welcome! Fill this out to get access to the ShareWare lending library.
      </p>
      <CreateAccountForm />
    </main>
  );
}
