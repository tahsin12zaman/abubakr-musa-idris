"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { SiteSearch } from "@/components/site-search";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/booking", label: "Book a trial" },
  { href: "/recitations", label: "Recitations" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 border-b backdrop-blur-2xl">
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-6xl px-6"
      >
        <div className="flex min-h-20 items-center justify-between gap-4">
        <Link
          href="/"
          data-magnetic
          className="magnetic font-semibold tracking-tight text-white"
        >
          ABUBAKR MUSA IDRIS
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="nav-link rounded-full px-4 py-2 text-sm text-neutral-300 hover:text-white"
            >
              {link.label}
            </Link>
          ))}

          <SiteSearch />
          <ThemeToggle />
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="menu-toggle flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 md:hidden"
        >
          <span className="h-0.5 w-5 rounded-full bg-white" />
          <span className="h-0.5 w-5 rounded-full bg-white" />
          <span className="h-0.5 w-5 rounded-full bg-white" />
        </button>
        </div>

        <div
          id="mobile-navigation"
          className={`mobile-menu grid md:hidden ${
            isMenuOpen ? "mobile-menu-open" : ""
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-col gap-2 border-t border-white/10 pb-5 pt-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className="nav-link rounded-2xl px-4 py-3 text-sm text-neutral-300 hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2">
                <SiteSearch />
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
