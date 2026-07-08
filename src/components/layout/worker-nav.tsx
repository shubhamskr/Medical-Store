"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/worker/home", label: "Dashboard" },
  { href: "/worker/about", label: "About" },
];

export function WorkerNav() {
  const pathname = usePathname();

  return (
    <nav className="mb-8 flex gap-2 overflow-x-auto border-b border-gray-200 pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition",
            pathname === link.href || pathname.startsWith(`${link.href}/`)
              ? "bg-emerald-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-emerald-50 hover:text-emerald-900"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
