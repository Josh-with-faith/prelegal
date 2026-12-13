"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { useAuth } from "@/lib/auth";

const input =
  "w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#209dd7] focus:outline-none";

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
        <label className="block text-sm font-medium">
          Email
          <input type="email" required autoFocus className={`${input} mt-1`} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            minLength={signingIn ? undefined : 8}
            autoComplete={signingIn ? "current-password" : "new-password"}
            className={`${input} mt-1`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {!signingIn && <span className="text-xs font-normal text-[#888888]">At least 8 characters.</span>}
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-[#753991] px-4 py-2 font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {signingIn ? "Sign in" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-[#888888]">
        {signingIn ? "No account yet? " : "Already have an account? "}
        <button
          type="button"
          className="font-semibold text-[#209dd7] hover:underline"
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
