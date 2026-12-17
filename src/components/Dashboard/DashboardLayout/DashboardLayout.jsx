import { useState } from "react";
import { Outlet } from "react-router-dom";
import NavBarDash from "../NavBarDash/NavBarDash";
import SideBarDash from "../SideBarDash/SideBarDash";

export default function DashBoardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col lg:flex-row bg-prime-cream text-prime-dark font-arabic"
    >
      {/* القائمة الجانبية */}
      <SideBarDash isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* المحتوى الرئيسي */}
      <div className="flex-1 flex flex-col min-w-0">
        <NavBarDash onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
