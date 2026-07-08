"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
};

export function DashboardNav({ items, title }: { items: NavItem[]; title: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-full min-w-0 shrink-0 lg:w-56">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-700">{title}</p>
      <nav className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition lg:whitespace-normal",
              pathname === item.href
                ? "bg-amber-500 text-white"
                : "bg-white text-gray-700 hover:bg-amber-50"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
