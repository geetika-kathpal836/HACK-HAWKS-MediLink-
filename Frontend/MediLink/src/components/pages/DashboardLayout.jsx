import { SidebarProvider } from "../ui/sidebar";
import { AppSidebar } from "./AppSidebar";   // DO NOT CHANGE NAME
import { TopNavbar } from "./TopNavbar";     // DO NOT CHANGE NAME

export default function DashboardLayout({ currentPage, onPageChange, children }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">

        {/* LEFT SIDEBAR */}
        <AppSidebar 
          currentPage={currentPage}
          onPageChange={onPageChange}
        />

        {/* RIGHT CONTENT AREA */}
        <div className="flex-1 flex flex-col w-full">

          {/* TOP NAVBAR */}
          <TopNavbar currentPage={currentPage} />

          {/* MAIN CONTENT */}
          <main className="flex-1 overflow-auto bg-background">
            <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>

        </div>

      </div>
    </SidebarProvider>
  );
}
