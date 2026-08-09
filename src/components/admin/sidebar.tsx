"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const adminNavLinks = [
  { href: "/admin", label: "Tableau de bord", icon: "📊" },
  { href: "/admin/profil", label: "Profil", icon: "👤" },
  { href: "/admin/competences", label: "Compétences", icon: "⚡" },
  { href: "/admin/experiences", label: "Expériences", icon: "💼" },
  { href: "/admin/formations", label: "Formations", icon: "🎓" },
  { href: "/admin/projets", label: "Projets", icon: "📁" },
  { href: "/admin/cv", label: "CV", icon: "📄" },
  { href: "/admin/messages", label: "Messages", icon: "✉️" },
  { href: "/admin/parametres", label: "Paramètres", icon: "⚙️" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <Link href="/admin" className="text-lg font-bold text-gray-900">
          Admin
        </Link>
      </div>
      <nav className="mt-4 px-3" aria-label="Administration">
        <ul className="space-y-1">
          {adminNavLinks.map((link) => {
            const isActive =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-50 text-accent-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span aria-hidden="true">{link.icon}</span>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 p-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
        >
          ← Voir le site
        </Link>
      </div>
    </aside>
  );
}
