"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

/**
 * Theme switcher with Light / Dark / System modes.
 *
 * `variant="icon"` renders a compact icon-only trigger (used in headers / mobile).
 * `variant="full"` renders an icon + current-mode label (used in the expanded sidebar).
 */
export function ThemeToggle({
  variant = "icon",
}: {
  variant?: "icon" | "full";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch: theme is only known on the client.
  useEffect(() => setMounted(true), []);

  const active = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2];
  const ActiveIcon = mounted ? active.icon : Monitor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          variant === "full" ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full h-9 justify-start gap-2 rounded-lg text-muted-foreground hover:text-foreground"
            />
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground"
              aria-label="Toggle theme"
            />
          )
        }
      >
        <ActiveIcon className="h-4 w-4 shrink-0" />
        {variant === "full" && (
          <span className="text-xs group-data-[collapsible=icon]:hidden">
            Theme: {mounted ? active.label : "System"}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => setTheme(value)}
            className="gap-2 text-sm"
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
            {mounted && theme === value && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
