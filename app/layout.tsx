import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/CartProvider";
import AiAssistant from "@/components/AiAssistant";
import ToastSoundListener from "@/components/ToastSoundListener";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GreenBasket – Smart Grocery Marketplace & Delivery System",
  description:
    "Farm-fresh vegetables, fruits and daily essentials from local stores — delivered to your door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-sans"
      >
        <CartProvider>{children}</CartProvider>
        <AiAssistant />
        <ToastSoundListener />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#003B2F",
              color: "#FAF7F0",
              border: "1px solid rgba(166, 226, 46, 0.35)",
              borderRadius: "16px",
              boxShadow: "0 18px 40px rgba(0, 59, 47, 0.28)",
              fontFamily: "var(--font-sans)",
            },
            classNames: {
              success: "!border-[#A6E22E] [&_[data-icon]]:!text-[#A6E22E]",
              error: "!border-red-400/60 [&_[data-icon]]:!text-red-400",
              description: "!text-white/75",
            },
          }}
        />
      </body>
    </html>
  );
}
