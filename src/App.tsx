import { useState } from "react";
import { useAuth } from "./auth";

export default function App() {
  const { user, loading, error, signIn, signOut } = useAuth();

  const [actionError, setActionError] = useState<string | null>(null);
  const run = (action: () => Promise<void>) => {
    setActionError(null);
    action().catch((e: unknown) =>
      setActionError(e instanceof Error ? e.message : String(e)),
    );
  };

  if (loading) return <p>Loading...</p>;

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", margin: "4rem auto", maxWidth: 480 }}>
      <h1>Skycloak React starter</h1>
      {(error ?? actionError) && <p role="alert">Sign-in failed: {error ?? actionError}</p>}
      {user ? (
        <>
          <p>
            Signed in as{" "}
            <strong>{user.profile.name ?? user.profile.email ?? user.profile.sub}</strong>
          </p>
          <button onClick={() => run(signOut)}>Sign out</button>
        </>
      ) : (
        <>
          <p>You are signed out.</p>
          <button onClick={() => run(signIn)}>Sign in</button>
        </>
      )}
    </main>
  );
}
