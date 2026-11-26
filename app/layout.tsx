
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import "leaflet/dist/leaflet.css";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "FixMap | See it. Report it. Fix it.",
    template: "%s | FixMap",
  },
  description:
    "FixMap helps communities report infrastructure problems, map local issues, and track their progress toward resolution.",
  applicationName: "FixMap",
  keywords: [
    "FixMap",
    "infrastructure reporting",
    "community mapping",
    "civic technology",
    "road damage",
    "public infrastructure",
  ],
  openGraph: {
    title: "FixMap | See it. Report it. Fix it.",
    description:
      "Make community infrastructure problems visible and track them toward resolution.",
    siteName: "FixMap",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}

        <Toaster
          position="top-right"
          richColors
          closeButton
          expand={false}
          duration={3500}
          toastOptions={{
            classNames: {
              toast: "font-sans",
            },
          }}
        />
      </body>
    </html>
  );
}
