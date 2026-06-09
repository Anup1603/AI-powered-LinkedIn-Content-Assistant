"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings as SettingsIcon,
  User,
  Link2,
  Palette,
  BrainCircuit,
  CalendarClock,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SETTINGS_NAV = [
  { href: "/settings/account", label: "Account", icon: User },
  { href: "/settings/connections", label: "Connections", icon: Link2 },
  { href: "/settings/brand", label: "Brand", icon: Palette },
  { href: "/settings/ai", label: "AI", icon: BrainCircuit },
  { href: "/settings/publishing", label: "Publishing", icon: CalendarClock },
] as const;

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
          <SettingsIcon className="h-6 w-6 text-primary" />
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, connections, brand, and preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[208px_1fr] lg:items-start">
        {/* Sub-sidebar */}
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-border/50 bg-card/60 p-2 lg:flex-col lg:overflow-visible">
          {SETTINGS_NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:shrink",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
