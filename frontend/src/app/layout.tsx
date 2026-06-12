import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LinkedIn AI Studio",
  description:
    "AI-powered content creation, scheduling, and publishing platform for LinkedIn.",
  keywords: ["LinkedIn", "AI", "content creation", "scheduling", "publishing"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="h-full antialiased">
        <ThemeProvider>
          <TooltipProvider delay={200}>
            <SidebarProvider>
              <div className="flex h-svh w-full overflow-hidden">
                {/* Desktop sidebar — hidden on mobile */}
                <div className="hidden md:block">
                  <AppSidebar />
                </div>
                <div className="flex flex-1 flex-col overflow-hidden">
                  <MobileTopBar />
                  <main className="flex-1 overflow-x-hidden overflow-y-auto pb-20 md:pb-0">
                    {children}
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </TooltipProvider>

          {/* Mobile bottom nav — visible only on small screens */}
          <MobileBottomNav />

          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
