"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  LayoutDashboard,
  LayoutList,
  PenLine,
  CalendarDays,
  BookOpen,
  Palette,
  BarChart3,
  Settings,
} from "lucide-react";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_SECTIONS = [
  {
    group: "Content",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Posts", href: "/posts", icon: LayoutList },
      { title: "Editor", href: "/editor", icon: PenLine },
      { title: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    group: "Resources",
    items: [
      { title: "Knowledge", href: "/knowledge-base", icon: BookOpen },
      { title: "Visual Studio", href: "/visual-studio", icon: Palette },
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    group: "Account",
    items: [{ title: "Settings", href: "/settings", icon: Settings }],
  },
];

/** Compact top bar shown only on mobile, where the sidebar is hidden. */
export function MobileTopBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/50 bg-background/95 px-4 backdrop-blur-lg md:hidden">
      <div className="flex items-center gap-1.5">
        <Sheet>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Open menu" />
            }
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 gap-0 p-0">
            <SheetHeader className="border-b border-border/50">
              <SheetTitle className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                  <LinkedInMark className="h-4 w-4 text-[9px]" />
                </div>
                LinkedIn AI Studio
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-4 overflow-y-auto p-3">
              {NAV_SECTIONS.map((section) => (
                <div key={section.group}>
                  <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                    {section.group}
                  </p>
                  <div className="flex flex-col gap-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active =
                        pathname === item.href ||
                        (item.href !== "/dashboard" && pathname.startsWith(item.href));
                      return (
                        <SheetClose
                          key={item.href}
                          render={
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                active
                                  ? "bg-primary/10 text-primary"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
                              )}
                            />
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {item.title}
                        </SheetClose>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-lg shadow-indigo/20">
            <LinkedInMark className="h-4 w-4 text-[9px]" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            LinkedIn AI Studio
          </span>
        </Link>
      </div>
      <ThemeToggle variant="icon" />
    </header>
  );
}
