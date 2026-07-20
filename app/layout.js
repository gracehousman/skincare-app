import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SkinPredict",
  description: "Bayes + Beta product recommendations using Sephora reviews",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen bg-stone-50">
          <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
            <nav className="mx-auto grid max-w-5xl grid-cols-3 items-center px-4 py-4 text-sm text-stone-600">
              <Link href="/" className="flex items-center gap-2 justify-self-start">
                <Image src="/icon.png" alt="SkinPredict icon" width={24} height={24} />
                <span className="font-medium text-stone-700">SkinPredict</span>
              </Link>
              <div className="flex items-center justify-center gap-6">
                <Link href="/" className="font-medium hover:text-amber-700 transition-colors">
                  Home
                </Link>
                <Link href="/about" className="font-medium hover:text-amber-700 transition-colors">
                  About
                </Link>
              </div>
              <div aria-hidden="true" />
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
