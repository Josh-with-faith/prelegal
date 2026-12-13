"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AuthForm from "@/components/AuthForm";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Si ya hay sesión (o acaba de abrirse), volvemos al inicio.
  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <header className="mb-6 text-center">
        <h1 className="hk-title">Prelegal</h1>
        <p className="hk-muted">Sign in to save and reopen your agreements.</p>
        <div className="hk-rule mt-4"><span /></div>
      </header>
      <section className="hk-panel p-7" aria-label="Sign in">
        {loading || user ? <p className="hk-muted text-center">Loading…</p> : <AuthForm onDone={() => router.replace("/")} />}
      </section>
      <p className="mt-5 text-center">
        <Link href="/" className="hk-muted hover:text-[#ece7d9] hover:underline">
          Continue without signing in
        </Link>
      </p>
    </main>
  );
}
