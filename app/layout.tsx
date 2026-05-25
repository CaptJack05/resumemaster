import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "Resume Master·AI — ATS-Ready Resumes from Your Master Profile",
    template: "%s | Resume Master·AI",
  },
  description:
    "Build your master career profile once, paste any job description, and get a fully tailored, ATS-optimized resume in seconds. Free to start.",
  keywords: ["resume builder", "AI resume", "ATS resume", "job application", "tailored resume"],
  openGraph: {
    type: "website",
    title: "Resume Master·AI",
    description: "One profile. Unlimited tailored resumes.",
    siteName: "Resume Master·AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume Master·AI",
    description: "One profile. Unlimited tailored resumes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
