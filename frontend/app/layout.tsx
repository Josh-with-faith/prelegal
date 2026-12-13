import type { Metadata } from "next";
import { Cinzel, EB_Garamond } from "next/font/google";
import "./globals.css";

const display = Cinzel({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "700"] });
const text = EB_Garamond({ variable: "--font-text", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Prelegal",
  description: "Draft legal agreements with an AI assistant",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
