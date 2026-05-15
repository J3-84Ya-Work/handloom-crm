"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  BarChart2,
  MessageCircle,
  Phone,
  UsersRound,
  Settings,
  Layers2,
  Database,
  Package,
  BookOpen,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

const navItems: NavItem[] = [
  { title: "Dashboard",    href: "/",             icon: LayoutDashboard },
  { title: "Customers",    href: "/customers",    icon: Users },
  { title: "Leads",        href: "/leads",        icon: TrendingUp,  badge: 8 },
  { title: "Orders",        href: "/orders",       icon: Package },
  { title: "Analytics",    href: "/analytics",    icon: BarChart2 },
  { title: "Data Hub",     href: "/sources",      icon: Database },
  { title: "WhatsApp",     href: "/conversations",icon: MessageCircle, badge: 12 },
  { title: "Calls",        href: "/calls",        icon: Phone },
  { title: "Team",         href: "/team",         icon: UsersRound },
  { title: "Docs",         href: "/docs",         icon: BookOpen },
];

const bottomItems: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-r border-[#E8EAF2] bg-white">
      {/* Logo */}
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 shadow-sm">
            <Layers2 className="h-4 w-4 text-white" />
          </div>
          <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold text-[#0F1117] tracking-tight">
              Handloom CRM
            </span>
            <span className="text-[11px] text-[#8B8FA8]">Anand International</span>
          </div>
        </div>
      </SidebarHeader>

      {/* Nav */}
      <SidebarContent className="px-3 py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                            isActive
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-[#6B7280] hover:bg-[#F5F6FA] hover:text-[#0F1117]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 transition-colors",
                              isActive ? "text-indigo-600" : "text-[#9CA3AF]"
                            )}
                          />
                          <span className="flex-1 group-data-[collapsible=icon]:hidden">
                            {item.title}
                          </span>
                          {item.badge && !isActive && (
                            <span className="group-data-[collapsible=icon]:hidden text-[10px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                              {item.badge}
                            </span>
                          )}
                          {isActive && (
                            <span className="group-data-[collapsible=icon]:hidden ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                          )}
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="px-3 pb-4 border-t border-[#E8EAF2] pt-3">
        <SidebarMenu>
          {bottomItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={isActive}
                  tooltip={item.title}
                  render={
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                        isActive
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-[#6B7280] hover:bg-[#F5F6FA] hover:text-[#0F1117]"
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-indigo-600" : "text-[#9CA3AF]")} />
                      <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                    </Link>
                  }
                />
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>

        {/* User pill */}
        <div className="mt-3 group-data-[collapsible=icon]:hidden mx-1">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#E8EAF2]">
            <div className="h-7 w-7 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-indigo-700">R</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-[#0F1117] truncate">Rishi Sharma</span>
              <span className="text-[10px] text-[#8B8FA8] truncate">Manager</span>
            </div>
          </div>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
