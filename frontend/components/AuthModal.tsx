"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { useAuth } from "@/lib/auth";


export default function AuthModal({ onClose }: { onClose: () => void }) {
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
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const signingIn = mode === "signin";
  return (
    <Modal title={signingIn ? "Sign in" : "Create account"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          Email
          <input type="email" required autoFocus className="hk-input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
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
        {error && <p role="alert" className="text-sm text-[#ff8a80]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="hk-btn hk-btn-primary w-full"
        >
          {signingIn ? "Sign in" : "Sign up"}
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
          {signingIn ? "Sign up" : "Sign in"}
        </button>
      </p>
    </Modal>
  );
}
