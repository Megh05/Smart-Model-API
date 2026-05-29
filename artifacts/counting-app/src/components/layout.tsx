import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Scan, Settings, LayoutDashboard, Plus, Menu } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Scans", href: "/scans", icon: Scan },
    { name: "Configurations", href: "/configs", icon: Settings },
  ];

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border h-14 flex items-center justify-center">
        <div className="font-mono text-xl font-bold tracking-tight text-sidebar-primary flex items-center gap-2 px-2">
          <div className="size-6 bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center rounded-sm">
            A
          </div>
          <span className="group-data-[collapsible=icon]:hidden">ALUMCOUNT</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Core</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.href}
                    tooltip={item.name}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-sidebar-foreground/50">Actions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="New Scan">
                  <Link href="/scans/new">
                    <Plus className="text-primary" />
                    <span>New Scan</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { toggleSidebar } = useSidebar();
  
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <header className="h-14 border-b border-border bg-card/50 backdrop-blur shrink-0 flex items-center px-4 md:px-6 gap-4 z-10 sticky top-0">
          <SidebarTrigger />
          <div className="h-4 w-px bg-border mx-2" />
          <div className="text-sm font-mono text-muted-foreground flex items-center gap-2">
            <span className="inline-block size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
            SYSTEM ONLINE
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 md:pt-8 container max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
