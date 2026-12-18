import type { Metadata } from "next";
import { Sora, Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import BackToTop from "@/components/BackToTop";
import NovaAiButton from "@/components/NovaAiButton";
import IntroSplash from "@/components/IntroSplash";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["400","600","700","800"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "CareNova — Smart Care. Better Health.",
  description: "Book verified specialist doctors in Bangladesh — in-person and online. AI health triage, real-time slots, secure SSLCommerz payment.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('carenova_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}try{if(location.pathname!=='/'||sessionStorage.getItem('carenova_intro_seen')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-skip')}catch(e){document.documentElement.classList.add('intro-skip')}" }} />
      </head>
      <body className={`${sora.variable} ${inter.variable} antialiased`}>
        <AuthProvider>{children}</AuthProvider>
        <NovaAiButton />
        <BackToTop />
        <IntroSplash />
        <Toaster position="top-center" closeButton expand visibleToasts={4} toastOptions={{ duration: 4200 }} />
      </body>
    </html>
  );
}
