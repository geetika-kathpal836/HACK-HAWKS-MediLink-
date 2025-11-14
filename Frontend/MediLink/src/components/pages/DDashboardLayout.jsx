import { useState } from "react";
import { Sidebar } from "../ui/sidebar";
import { Button } from "../ui/button";
import { Menu, X, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const DDashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear auth token and redirect to login
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } bg-gradient-to-b from-blue-600 to-blue-800 text-white transition-all duration-300 overflow-hidden shadow-lg`}
      >
        <div className="p-6">
          <h1 className="text-2xl font-bold">MediLink</h1>
          <p className="text-blue-100 text-sm mt-1">Doctor Portal</p>
        </div>

        <nav className="space-y-2 p-4">
          <NavItem
            label="Dashboard"
            path="/doctor/dashboard"
            icon="📊"
            onClick={() => navigate("/doctor/dashboard")}
          />
          <NavItem
            label="Patient Queue"
            path="/doctor/queue"
            icon="👥"
            onClick={() => navigate("/doctor/queue")}
          />
          <NavItem
            label="My Patients"
            path="/doctor/patients"
            icon="👨‍⚕️"
            onClick={() => navigate("/doctor/patients")}
          />
          <NavItem
            label="Prescriptions"
            path="/doctor/prescriptions"
            icon="💊"
            onClick={() => navigate("/doctor/prescriptions")}
          />
          <NavItem
            label="Reports"
            path="/doctor/reports"
            icon="📋"
            onClick={() => navigate("/doctor/reports")}
          />
          <NavItem
            label="Profile"
            path="/doctor/profile"
            icon="👤"
            onClick={() => navigate("/doctor/profile")}
          />
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <Button
            variant="ghost"
            className="w-full text-left text-white hover:bg-blue-700 justify-start"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-600"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Dr. Name</span>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full"></div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ label, path, icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-3 text-sm font-medium"
    >
      <span className="text-lg">{icon}</span>
      {label}
    </button>
  );
};

export default DDashboardLayout;
