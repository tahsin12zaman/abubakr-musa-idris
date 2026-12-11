import Link from "next/link";
import { SiteSearch } from "@/components/site-search";

const links = [
  { href: "/", label: "Home" },
  { href: "/booking", label: "Book a trial" },
  { href: "/recitations", label: "Recitations" },
];

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-neutral-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link href="/" className="font-semibold text-white">
          ABUBAKR MUSA IDRIS
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm text-neutral-300 transition hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}

          <SiteSearch />
        </div>
      </nav>
    </header>
  );
}