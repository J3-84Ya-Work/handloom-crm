import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";
import { AppTopbar } from "@/components/app-topbar";
import { AIChatbot } from "@/components/ai-chatbot";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Handloom CRM — Jai Hind Textiles",
  description: "Unified CRM for Handloom Manufacturing & Trading",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full overflow-hidden`}>
      <body className="h-full overflow-hidden flex flex-col antialiased">
        <TooltipProvider>
          <SidebarProvider defaultOpen={true} className="h-full">
            <AppSidebar />
            <SidebarInset className="flex flex-col h-svh overflow-hidden">
              <AppTopbar />
              <div className="flex-1 overflow-y-auto overflow-x-hidden min-w-0">
                <main className="p-6 min-w-0">
                  {children}
                </main>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
        <AIChatbot />
      </body>
    </html>
  );
}
