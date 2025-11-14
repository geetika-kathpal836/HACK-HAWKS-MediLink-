import { Bell, User, LogOut, Settings } from "lucide-react";
import { SidebarTrigger } from "../ui/sidebar";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function TopNavbar({ currentPage }) {
  const [hospital, setHospital] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHospital = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setHospital(data.user);
        }
      } catch (err) {
        console.error("Failed to fetch hospital data:", err);
      }
    };
    fetchHospital();
  }, []);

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

  // Format page name for display
  const getPageTitle = (page) => {
    const titles = {
      dashboard: "Dashboard",
      "add-doctors": "Add Doctors",
      doctors: "Doctor List",
      queue: "Queue Management",
      emergency: "Emergency Alerts",
      patients: "Patient Records",
      analytics: "Analytics",
      profile: "Hospital Profile",
    };
    return titles[page] || "Dashboard";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm shadow-sm">
      <div className="flex h-16 items-center justify-between px-6 gap-4">
        {/* Left: Sidebar Trigger + Page Title */}
        <div className="flex items-center gap-4 min-w-0">
          <SidebarTrigger className="hover:bg-muted rounded-lg transition-colors h-9 w-9" />
          <div className="hidden md:block">
            <h2 className="text-lg font-semibold text-foreground truncate">
              {getPageTitle(currentPage)}
            </h2>
            <p className="text-xs text-muted-foreground">
              {hospital?.hospitalName || "Hospital Dashboard"}
            </p>
          </div>
        </div>

        {/* Right: Notifications + Profile Menu */}
        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="relative hover:bg-muted rounded-full transition-colors"
            title="Notifications"
          >
            <Bell className="h-5 w-5 text-foreground" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-destructive text-white text-xs font-bold">
              3
            </Badge>
          </Button>

          {/* Divider */}
          <div className="h-6 w-px bg-border hidden sm:block" />

          {/* Profile Menu */}
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full hover:bg-muted transition-colors"
              onClick={() => setShowMenu(!showMenu)}
              title="Profile Menu"
            >
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow text-white font-bold">
                {hospital?.hospitalName?.charAt(0).toUpperCase() || "H"}
              </div>
            </Button>

            {/* Dropdown Menu */}
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-3 border-b border-border">
                  <p className="text-sm font-semibold text-foreground">
                    {hospital?.hospitalName || "Hospital"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {hospital?.email || "hospital@example.com"}
                  </p>
                </div>
                <div className="p-2 space-y-1">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm gap-2"
                    onClick={() => {
                      navigate("/hospital/" + hospital?._id + "#profile");
                      setShowMenu(false);
                    }}
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm gap-2"
                    onClick={() => setShowMenu(false)}
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Button>
                </div>
                <div className="p-2 border-t border-border">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm gap-2 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setShowMenu(false);
                      handleLogout();
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}