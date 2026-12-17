import { NavLink } from "react-router-dom";
import { X } from "lucide-react";

export default function SideBarDash({ isOpen, setIsOpen }) {
  const navItems = [
    { to: "our-partners", label: "شركاء النجاح" },
    { to: "message", label: "الرسائل" },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-prime-dark/50 z-40 lg:hidden"
        ></div>
      )}

      {/* القائمة الجانبية: تظهر من اليمين في العربية */}
      <aside
        className={`fixed lg:static top-0 start-0 min-h-screen bg-prime-dark text-prime-cream font-arabic shadow-lg w-64 p-6
        flex flex-col overflow-y-auto transition-transform duration-300 z-50 border-e border-prime-cream/10
        ${isOpen ? "translate-x-0" : "translate-x-full"}
        lg:translate-x-0`}
      >
        {/* زر الإغلاق */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="إغلاق القائمة"
          className="lg:hidden absolute top-4 end-4 text-prime-cream hover:text-prime-terracotta transition"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold border-b border-prime-cream/20 mb-8 pb-4 text-center text-prime-cream">
          لوحة التحكم
        </h2>

        <nav className="flex-1">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `block text-lg font-medium rounded-xl px-4 py-2 cursor-pointer transition-all duration-200
                    ${
                      isActive
                        ? "bg-prime-terracotta text-white shadow-md"
                        : "text-prime-cream hover:bg-prime-cream/10 hover:text-prime-sand"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
