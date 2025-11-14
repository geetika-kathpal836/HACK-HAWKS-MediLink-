import {
  LayoutDashboard,
  UserPlus,
  Users,
  Clock,
  AlertTriangle,
  FileText,
  BarChart3,
  User,
  LogOut,
  HeartPulse,
  ChevronRight,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../ui/sidebar";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

// ✅ Use internal keys instead of URLs
const menuItems = [
  { title: "Dashboard", key: "dashboard", icon: LayoutDashboard, color: "from-primary to-primary" },
  { title: "Add Doctors", key: "add-doctors", icon: UserPlus, color: "from-blue-500 to-blue-600" },
  { title: "Doctor List", key: "doctors", icon: Users, color: "from-purple-500 to-purple-600" },
  { title: "Queue Management", key: "queue", icon: Clock, color: "from-orange-500 to-orange-600" },
  { title: "Emergency Alerts", key: "emergency", icon: AlertTriangle, color: "from-red-500 to-red-600" },
  { title: "Patient Records", key: "patients", icon: FileText, color: "from-cyan-500 to-cyan-600" },
  { title: "Analytics", key: "analytics", icon: BarChart3, color: "from-green-500 to-green-600" },
  { title: "Profile", key: "profile", icon: User, color: "from-indigo-500 to-indigo-600" },
];

export function AppSidebar({ currentPage, onPageChange }) {
  const { open } = useSidebar();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      toast.success("Logged out successfully!");
      navigate("/login");
    } catch (err) {
      toast.error("Logout failed");
      console.error(err);
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarContent className="py-4 px-0">

        {/* Logo & Header */}
        <div className="px-4 mb-8">
          <div className="flex items-center gap-3 group">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary via-primary to-secondary shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
              <HeartPulse className="h-6 w-6 text-white" />
            </div>

            {open && (
              <div className="flex-1 overflow-hidden animate-in fade-in slide-in-from-left-2">
                <h1 className="text-lg font-bold text-sidebar-foreground leading-tight">
                  MediLink
                </h1>
                <p className="text-xs text-sidebar-foreground/60 font-medium">
                  Hospital Admin
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <SidebarGroup>
          {open && (
            <div className="px-4 mb-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wide">
              Menu
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">

              {/* ✅ Sidebar navigation (state-based) */}
              {menuItems.map((item) => {
                const isActive = currentPage === item.key;
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <div
                        onClick={() => onPageChange(item.key)}
                        className={`group relative w-full flex items-center gap-3 cursor-pointer rounded-lg transition-all duration-300 px-3 py-2.5 font-medium text-sm
                          ${isActive 
                            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-md" 
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                          }
                        `}
                      >
                        {isActive && (
                          <div className={`absolute inset-0 rounded-lg bg-gradient-to-r ${item.color} opacity-20`} />
                        )}
                        <item.icon className={`h-5 w-5 transition-all duration-300 flex-shrink-0 ${isActive ? "scale-110" : "group-hover:scale-105"}`} />
                        {open && (
                          <>
                            <span className="flex-1 relative z-10">{item.title}</span>
                            {isActive && (
                              <ChevronRight className="h-4 w-4 relative z-10 animate-in slide-in-from-left-1" />
                            )}
                          </>
                        )}
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Logout Button */}
        <div className="px-2">
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 rounded-lg font-medium"
          >
            <LogOut className="h-5 w-5" />
            {open && <span>Logout</span>}
          </Button>
        </div>

      </SidebarContent>
    </Sidebar>
  );
}
