"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

interface PageHeaderProps {
  /** Optional leading icon shown next to the title. */
  icon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-aligned action controls (buttons, toggles). */
  actions?: ReactNode;
  /** Optional breadcrumb trail rendered above the title. */
  breadcrumb?: Crumb[];
  /** Optional second row under the title (search, filters). */
  children?: ReactNode;
  className?: string;
}

/**
 * Shared sticky page header so every screen places its title, actions, and
 * search/filters in the same position and keeps them fixed while the page
 * body scrolls. The scroll container is the app shell's <main>.
 */
export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
  breadcrumb,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "sticky top-0 z-20 space-y-4 border-b border-border/50 bg-background/95 px-4 pt-4 pb-4 backdrop-blur sm:px-6 sm:pt-6 lg:px-8 lg:pt-8",
        className,
      )}
    >
      <div className="space-y-2">
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumbs items={breadcrumb} />
        )}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
              {Icon && <Icon className="h-6 w-6 shrink-0 text-primary" />}
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Standard scrollable body wrapper paired with <PageHeader>. */
export function PageBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-4 py-6 sm:px-6 lg:px-8", className)}>{children}</div>
  );
}
