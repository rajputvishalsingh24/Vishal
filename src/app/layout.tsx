import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ReducedMotionProvider } from "@/components/portfolio/motion-wrapper";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://vishalkumarsingh.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vishal Kumar Singh | MBA Candidate in Product Management",
    template: "%s | Vishal Kumar Singh",
  },
  description:
    "Explore the portfolio of Vishal Kumar Singh, an MBA Product Management candidate at Hari Shankar Singhania School of Business. Discover product projects, experience, skills and interests.",
  keywords: [
    "Vishal Kumar Singh",
    "Product Management",
    "MBA Product Management",
    "Hari Shankar Singhania School of Business",
    "JK Lakshmipat University",
    "Product Owner Intern",
    "Product Portfolio",
  ],
  authors: [{ name: "Vishal Kumar Singh" }],
  creator: "Vishal Kumar Singh",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Vishal Kumar Singh — Product Management Portfolio",
    title: "Vishal Kumar Singh | MBA Candidate in Product Management",
    description:
      "Explore the portfolio of Vishal Kumar Singh, an MBA Product Management candidate at Hari Shankar Singhania School of Business. Discover product projects, experience, skills and interests.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Vishal Kumar Singh | MBA Candidate in Product Management",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vishal Kumar Singh | MBA Candidate in Product Management",
    description:
      "Explore the portfolio of Vishal Kumar Singh, an MBA Product Management candidate at Hari Shankar Singhania School of Business.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <ReducedMotionProvider>
            {children}
            <Toaster position="bottom-right" richColors closeButton />
          </ReducedMotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
