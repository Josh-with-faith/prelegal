"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

/** Formulario de inicio de sesión / registro; llama a `onDone` cuando la sesión queda abierta. */
export default function AuthForm({ onDone }: { onDone: () => void }) {
  const { signin, signup } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await (mode === "signin" ? signin : signup)(email, password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  const signingIn = mode === "signin";
  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          Email
          <input type="email" required autoFocus autoComplete="email" className="hk-input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          Password
          <input
            type="password"
            required
            minLength={signingIn ? undefined : 8}
            autoComplete={signingIn ? "current-password" : "new-password"}
            className="hk-input mt-1"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {!signingIn && <span className="hk-muted block text-sm">At least 8 characters.</span>}
        </label>
        {error && <p role="alert" className="text-[#ff8a80]">{error}</p>}
        <button type="submit" disabled={busy} className="hk-btn hk-btn-primary w-full py-2.5">
          {signingIn ? "Sign in" : "Create account"}
        </button>
      </form>
      <p className="hk-muted mt-5 text-center">
        {signingIn ? "No account yet? " : "Already have an account? "}
        <button
          type="button"
          className="font-semibold text-[#7fd0f2] hover:underline"
          onClick={() => {
            setMode(signingIn ? "signup" : "signin");
            setError("");
          }}
        >
          {signingIn ? "Create one" : "Sign in"}
        </button>
      </p>
    </>
  );
}
