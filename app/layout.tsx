import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";
import { ToastContainer } from "react-toastify";
import { ThemeScript } from "@/components/shared/theme-script";
import { BodyPointerEventsFix } from "./_components/BodyPointerEventsFix";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Rentulator",
    default: "Rentulator",
  },
  description:
    "Manage tenants, rooms, electric bills, and invoices for rental properties with Rentulator",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <SessionProvider session={session}>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable}`}
        // ThemeScript adds the "dark" class before React starts
        suppressHydrationWarning
      >
        <head>
          <ThemeScript />
        </head>
        <body>
          <BodyPointerEventsFix />
          {children}
          <ToastContainer />
        </body>
      </html>
    </SessionProvider>
  );
}
