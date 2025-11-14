import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  AlertCircle,
  Pill,
  CreditCard,
  LogOut,
  Settings,
  User,
  Heart,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const navLinks = [
  { name: "Dashboard", icon: LayoutDashboard, page: "dashboard" },
  { name: "Book Appointment", icon: Calendar, page: "book-appointment" },
  { name: "Emergency", icon: AlertCircle, page: "emergency" },
  { name: "Verify Medicine", icon: Pill, page: "verify-medicine" },
  { name: "Payments", icon: CreditCard, page: "payments" },
];

function DashboardNavbar({
  currentPage = "dashboard",
  onPageChange = () => {},
  patient,
}) {
  const navigate = useNavigate();

  // Load current user from server if parent didn't pass it
  const [user, setUser] = useState(patient || null);

  useEffect(() => {
    if (patient) return setUser(patient);

    const load = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!res.ok) return setUser(null);
        const json = await res.json();
        setUser(json.user || null);
      } catch (err) {
        console.warn("Failed to fetch current user", err);
        setUser(null);
      }
    };

    load();
  }, [patient]);

  // Patient/Hospital details
  const patientName = user?.name || "Loading...";
  const patientId = user?._id?.slice(-6)?.toUpperCase() || user?.id?.slice(-6)?.toUpperCase() || "------";

  // ✅ Check if user has uploaded a real profile photo
  const profileImage = user?.profileImage
    ? user.profileImage.startsWith("http")
      ? `${user.profileImage}?t=${Date.now()}`
      : `http://localhost:5000${user.profileImage}?t=${Date.now()}`
    : `https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=${encodeURIComponent(
        user?.name || "guest"
      )}`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/40 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 🧠 Logo */}
          <motion.div
            className="flex items-center gap-2 cursor-pointer"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => onPageChange("dashboard")}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Heart className="w-6 h-6 text-[#00BFA6] fill-[#00BFA6]" />
            </motion.div>
            <span className="bg-gradient-to-r from-[#00BFA6] to-[#2196F3] bg-clip-text text-transparent font-bold text-lg">
              MediLink
            </span>
          </motion.div>

          {/* 🧭 Navigation */}
          <div className="hidden lg:flex items-center gap-2">
            {navLinks.map((link, index) => {
              const Icon = link.icon;
              const isActive = currentPage === link.page;

              return (
                <motion.button
                  key={link.name}
                  onClick={() => onPageChange(link.page)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium ${
                    isActive
                      ? "text-[#00BFA6]"
                      : "text-gray-600 hover:text-[#00BFA6]"
                  }`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{link.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeLink"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#00BFA6] to-[#2196F3] rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* 👤 User Dropdown */}
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.button
                  className="flex items-center gap-3 hover:opacity-90 transition-opacity"
                  whileHover={{ scale: 1.03 }}
                >
                  {/* ✅ Avatar with gradient ring */}
                  <div className="p-[2px] rounded-full bg-gradient-to-r from-[#00BFA6] to-[#2196F3] shadow-[0_0_10px_rgba(0,191,166,0.3)]">
                    <Avatar className="h-10 w-10 rounded-full border-2 border-white overflow-hidden">
                      <AvatarImage
                        src={profileImage}
                        alt="User Avatar"
                        className="object-cover w-full h-full rounded-full"
                      />
                      <AvatarFallback className="bg-gray-200 text-gray-700 font-semibold">
                        {patientName?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  {/* 🩺 Name & ID */}
                  <div className="hidden md:block text-left">
                    <p className="text-sm text-gray-900 font-medium leading-tight">
                      {patientName}
                    </p>
                    <p className="text-xs text-gray-500">ID: {patientId}</p>
                  </div>
                </motion.button>
              </DropdownMenuTrigger>

              {/* 🧾 Dropdown Content */}
              <DropdownMenuContent
                align="end"
                sideOffset={12}
                className="relative w-56 border border-white/30 bg-white/80 backdrop-blur-xl shadow-[0_8px_25px_rgba(0,0,0,0.08)] rounded-2xl p-2 ring-1 ring-white/20 animate-fade-in"
              >
                <div className="absolute -top-2 right-6 w-3 h-3 rotate-45 bg-white/80 border-t border-l border-white/40 backdrop-blur-xl"></div>

                <DropdownMenuLabel className="text-gray-700 text-sm font-semibold px-3 py-1.5">
                  My Account
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 border-t border-gray-200/70" />

                {/* ✅ Navigation */}
                <DropdownMenuItem
                  onClick={() => navigate(`/patient/${user?.id || user?._id}/profile`)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-gray-700 hover:bg-gradient-to-r hover:from-[#E0F7F5] hover:to-[#EBF5FF] hover:text-[#00BFA6] transition-all"
                >
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => navigate(`/patient/${user?.id || user?._id}/settings`)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-gray-700 hover:bg-gradient-to-r hover:from-[#E0F7F5] hover:to-[#EBF5FF] hover:text-[#00BFA6] transition-all"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1 border-t border-gray-200/70" />

                {/* 🚪 Logout */}
                <DropdownMenuItem
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                  onClick={async () => {
                    try {
                      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
                    } catch (err) {
                      console.warn('Logout error', err);
                    } finally {
                      window.location.href = '/';
                    }
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default DashboardNavbar;
