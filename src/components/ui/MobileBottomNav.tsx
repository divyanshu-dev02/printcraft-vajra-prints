"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, ShoppingBag, Heart, ShieldCheck, Layers } from "./icons";

export default function MobileBottomNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Home", href: "/", icon: Layers },
    { label: "Shop", href: "/shop", icon: ShoppingBag },
    { label: "Design", href: "/editor", icon: Sparkles },
    { label: "Wishlist", href: "/wishlist", icon: Heart },
    { label: "Account", href: "/account", icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#FDFBF7]/95 backdrop-blur-md border-t border-[#E5DEC9] px-2 py-1.5 flex items-center justify-around shadow-lg"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active =
          tab.href === "/" ? pathname === "/" : pathname?.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition ${
              active ? "text-[#12161A]" : "text-[#6B6354]"
            }`}
          >
            <Icon
              size={18}
              className={active ? "text-[#D4AF37]" : "text-[#6B6354]"}
            />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
