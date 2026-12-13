"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/centers", label: "Centers" },
  { href: "/collectors", label: "Collectors" },
  { href: "/categories", label: "Categories" },
  { href: "/requests", label: "Requests" },
  { href: "/facilities", label: "Facilities" },
  { href: "/recycling", label: "Recycling" },
  { href: "/disposal", label: "Disposal" },
  { href: "/reports", label: "Reports" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-[var(--line)] bg-[var(--forest)] text-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="border-b border-white/10 px-5 py-6">
        <p className="font-display text-2xl tracking-tight">EcoCycle</p>
        <p className="mt-1 text-xs text-emerald-100/80">
          E-Waste Management System
        </p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-col lg:overflow-visible lg:px-3 lg:py-4">
        {links.map((link) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-white/15 font-semibold text-white"
                  : "text-emerald-50/80 hover:bg-white/10 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
