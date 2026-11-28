"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/layout/logo";
import { hidesSiteChrome } from "@/lib/chrome";

const columns = [
  { title: "Practice", links: [["Exams", "/categories"], ["My attempts", "/dashboard/exams"], ["Create account", "/signup"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Cookies", "/cookie-policy"]] },
];

export default function SiteFooter() {
  const pathname = usePathname();
  if (hidesSiteChrome(pathname)) return null;

  return (
    <footer className="bg-deep text-deep-ink">
      <div className="page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo onDeep />
          <p className="mt-4 text-sm leading-6 text-deep-ink-2">
            Full-length mock tests for competitive exams, with exam-day timing and a clear breakdown of every answer.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-marigold">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-deep-ink-2 hover:text-deep-ink">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-deep-ink/15">
        <p className="page py-5 text-xs text-deep-ink-2">&copy; {new Date().getFullYear()} Test Explorer</p>
      </div>
    </footer>
  );
}
