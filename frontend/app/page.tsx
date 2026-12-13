import App from "@/components/App";
import { AuthProvider } from "@/lib/auth";

export default function Home() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
