"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import UserNav from "@/components/Navbar/UserNav"; // Adjust path if needed

interface SiteHeaderProps {
  user?: any;
  profile?: any;
}

export function SiteHeader({ user, profile }: SiteHeaderProps) {
  const pathname = usePathname();

  // Hide the navbar on dashboard, auth and test pages
  const hiddenPrefixes = ["/dashboard", "/profile", "/login", "/signup", "/forgot-password", "/update-password"];
  const hiddenKeywords = ["/result", "/mock", "/review"];

  if (
    hiddenPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    hiddenKeywords.some((keyword) => pathname.includes(keyword))
  ) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur shadow-sm supports-backdrop-filter:bg-white/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* ================= LEFT SIDE: BRANDING ================= */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              TE
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Test Explorer</span>
          </Link>
        </div>

        {/* ================= CENTER: NAVIGATION ================= */}
        <nav className="hidden md:flex gap-8 items-center text-sm font-medium text-gray-600">
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <Link href="/categories" className="hover:text-blue-600 transition-colors">
            Exams
          </Link>
          <Link href="/about" className="hover:text-blue-600 transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-blue-600 transition-colors">
            Contact
          </Link>
        </nav>

        {/* ================= RIGHT SIDE: AUTHENTICATION ================= */}
        <div className="flex items-center gap-4">
          {user && profile ? (
            // --- LOGGED IN: UserNav ---
            // Note: You might need to update UserNav internally to handle links too, 
            // or we pass the base path if UserNav accepts it.
            <UserNav profile={profile} email={user.email} />
          ) : (
            // --- GUEST VIEW ---
            <>
              <Link
                href="/login"
                className="hidden sm:block text-sm font-medium text-gray-700 hover:text-blue-600"
              >
                Log in
              </Link>
              
              <Link
                href="/signup"
                className="px-5 py-2 rounded-full text-sm font-medium text-white bg-blue-600"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}