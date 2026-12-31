import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { BloodChatbot } from "@/components/chatbot/BloodChatbot";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "RoktoBondhu | BD Blood Donation Platform",
  description:
    "Connect blood donors with patients in need across all 64 districts of Bangladesh. Fast donor search, verified blood requests, and community support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#FAFAFA] text-slate-900 antialiased">
        <AuthProvider>
          {children}
          <BloodChatbot />
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
