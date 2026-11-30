"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserNav from "@/components/Navbar/UserNav";
import Logo from "@/components/layout/logo";
import { hidesSiteChrome } from "@/lib/chrome";

interface SiteHeaderProps {
  profile: { full_name: string | null; role: string } | null;
  // Took a mock without an account (anonymous sign-in)
  guest?: boolean;
}

export function SiteHeader({ profile, guest }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (hidesSiteChrome(pathname)) return null;

  const isAdmin = profile?.role === "super_admin";
  const links = profile
    ? [
        { href: "/categories", label: "Exams" },
        isAdmin ? { href: "/dashboard/admin", label: "Admin" } : { href: "/dashboard/exams", label: "My attempts" },
      ]
    : guest
    ? [
        { href: "/categories", label: "Exams" },
        { href: "/dashboard/exams", label: "My attempts" },
      ]
    : [
        { href: "/categories", label: "Exams" },
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
      ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <div className="page flex h-16 items-center gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-sm font-medium ${isActive(link.href) ? "bg-surface-2 text-ink" : "text-ink-2 hover:text-ink"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {profile ? (
            <UserNav profile={profile} />
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost hidden sm:inline-flex">Log in</Link>
              <Link href={guest ? "/signup" : "/categories"} className="btn btn-primary hidden sm:inline-flex">{guest ? "Sign up to save results" : "Start free mock"}</Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-paper md:hidden">
          <div className="page flex flex-col py-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="py-3 text-base font-medium text-ink">
                {link.label}
              </Link>
            ))}
            {!profile && (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="py-3 text-base font-medium text-ink">Log in</Link>
                <Link href={guest ? "/signup" : "/categories"} onClick={() => setOpen(false)} className="btn btn-primary my-2">{guest ? "Sign up to save results" : "Start free mock"}</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
