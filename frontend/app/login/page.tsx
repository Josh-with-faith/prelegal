import type { Metadata } from "next";
import LoginPage from "@/components/LoginPage";
import { AuthProvider } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in – Prelegal" };

export default function Login() {
  return (
    <AuthProvider>
      <LoginPage />
    </AuthProvider>
  );
}
