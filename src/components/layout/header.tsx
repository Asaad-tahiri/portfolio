"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#skills", label: "Compétences" },
  { href: "#projects", label: "Projets" },
  { href: "#parcours", label: "Parcours" },
  { href: "/contact", label: "Contact", isPage: true },
];

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      setScrollProgress(progress);
      setScrolled(scrollTop > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Progress indicator */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[3px] bg-transparent">
        <div
          className="h-full bg-navy-600 transition-none"
          style={{ width: `${scrollProgress * 100}%`, transformOrigin: "left" }}
        />
      </div>

      <header
        className={cn(
          "fixed top-[3px] left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-cream/90 backdrop-blur-md shadow-sm border-b border-sand-200/50"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav
            className="flex h-16 items-center justify-between"
            aria-label="Navigation principale"
          >
            <Link
              href="/"
              className="text-xl font-bold text-navy-800 transition-colors hover:text-navy-600"
            >
              Asaad <span className="text-navy-400">Tahiri</span>
            </Link>

            {/* Desktop navigation */}
            <ul className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => (
                <li key={link.href}>
                  {link.isPage ? (
                    <Link
                      href={link.href}
                      className={cn(
                        "rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                        pathname === link.href
                          ? "bg-navy-600 text-white"
                          : "text-navy-600 hover:bg-sand-100 hover:text-navy-800"
                      )}
                      aria-current={
                        pathname === link.href ? "page" : undefined
                      }
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      className="rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 text-navy-600 hover:bg-sand-100 hover:text-navy-800"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {/* Mobile menu button */}
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-lg p-2 text-navy-600 hover:bg-sand-100 md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={
                mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"
              }
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                )}
              </svg>
            </button>
          </nav>

          {/* Mobile navigation */}
          {mobileMenuOpen && (
            <div
              id="mobile-menu"
              className="border-t border-sand-200 pb-4 md:hidden"
            >
              <ul className="mt-2 space-y-1">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    {link.isPage ? (
                      <Link
                        href={link.href}
                        className={cn(
                          "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          pathname === link.href
                            ? "bg-navy-50 text-navy-700"
                            : "text-navy-600 hover:bg-sand-100 hover:text-navy-800"
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="block rounded-lg px-3 py-2 text-sm font-medium transition-colors text-navy-600 hover:bg-sand-100 hover:text-navy-800"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
