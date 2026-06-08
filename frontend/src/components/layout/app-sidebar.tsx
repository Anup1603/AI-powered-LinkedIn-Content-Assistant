"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  PenLine,
  CalendarDays,
  BookOpen,
  Palette,
  BarChart3,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const ICON_MAP = {
  LayoutDashboard,
  Sparkles,
  PenLine,
  CalendarDays,
  BookOpen,
  Palette,
  BarChart3,
  Settings,
} as const;

const NAV_SECTIONS = [
  {
    label: "Content",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" as const },
      { title: "Generate", href: "/generate", icon: "Sparkles" as const },
      { title: "Editor", href: "/editor", icon: "PenLine" as const },
      { title: "Calendar", href: "/calendar", icon: "CalendarDays" as const },
    ],
  },
  {
    label: "Resources",
    items: [
      { title: "Knowledge Base", href: "/knowledge-base", icon: "BookOpen" as const },
      { title: "Visual Studio", href: "/visual-studio", icon: "Palette" as const },
      { title: "Analytics", href: "/analytics", icon: "BarChart3" as const },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { toggleSidebar, state } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      {/* ─── Logo Header ─── */}
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gradient-primary shadow-lg shadow-indigo/20">
            <LinkedInMark className="h-5 w-5 text-[10px]" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold tracking-tight text-foreground">
              LinkedIn AI Studio
            </span>
            <span className="text-[10px] font-medium text-muted-foreground">
              Content Platform
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <Separator className="mx-4 w-auto" />

      {/* ─── Navigation ─── */}
      <SidebarContent className="px-2 pt-2">
        {NAV_SECTIONS.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold mb-1">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={isActive}
                        tooltip={item.title}
                        className={`
                          relative h-9 rounded-lg transition-all duration-200
                          ${isActive
                            ? "bg-primary/10 text-primary font-medium shadow-sm"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                          }
                        `}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                        <span>{item.title}</span>
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full gradient-primary" />
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* ─── Footer ─── */}
      <SidebarFooter className="p-2">
        <Separator className="mb-2" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/settings" />}
              isActive={pathname === "/settings"}
              tooltip="Settings"
              className={`
                h-9 rounded-lg transition-all duration-200
                ${pathname === "/settings"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }
              `}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* Theme switcher — Light / Dark / System */}
        <div className="mt-1 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
          <span className="group-data-[collapsible=icon]:hidden">
            <ThemeToggle variant="full" />
          </span>
          <span className="hidden group-data-[collapsible=icon]:inline-flex">
            <ThemeToggle variant="icon" />
          </span>
        </div>

        {/* Collapse toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="w-full h-8 mt-1 text-muted-foreground hover:text-foreground"
        >
          {state === "expanded" ? (
            <>
              <ChevronsLeft className="h-4 w-4 mr-2" />
              <span className="group-data-[collapsible=icon]:hidden text-xs">Collapse</span>
            </>
          ) : (
            <ChevronsRight className="h-4 w-4" />
          )}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
