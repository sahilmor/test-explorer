import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans } from "next/font/google";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import { Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { NoticeToast } from "@/components/layout/notice-toast";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex" });
const serif = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: { default: "Test Explorer", template: "%s | Test Explorer" },
  description: "Free full-length NEET UG and JEE Main mock tests with real exam timing, marking and a detailed result.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  // A guest (anonymous sign-in) gets the logged-out header with a way to save their results
  const { data: profile } = user && !user.is_anonymous
    ? await (await createClient()).from("profiles").select("full_name, role").eq("id", user.id).single()
    : { data: null };

  return (
    <html lang="en" suppressHydrationWarning className={`${plex.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2">
            Skip to content
          </a>
          <SiteHeader profile={profile} guest={!!user?.is_anonymous} />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
          <Toaster />
          <Suspense>
            <NoticeToast />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
