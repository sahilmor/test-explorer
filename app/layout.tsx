import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server"; 
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Metadata } from "next"; // Import Metadata type
import { ThemeProvider } from "@/components/providers/theme-provider";

// 1. ADD METADATA EXPORT
export const metadata: Metadata = {
  title: "Test Explorer",
  description: "Your learning journey starts here.",
  icons: {
    icon: "/favicon.ico", // This path works for both local and prod
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  const headersList = await headers();
  const currentPath = headersList.get("x-current-path") || "/";
  const isDashboard = currentPath.startsWith("/dashboard");

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 font-sans antialiased" suppressHydrationWarning={true}>
        <ThemeProvider>
          {!isDashboard && <SiteHeader user={user} profile={profile} />}
          <main>{children}</main>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
