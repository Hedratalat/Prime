import { FiLogOut } from "react-icons/fi";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../../../firebase";

export default function NavBarDash({ onMenuClick }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("خطأ في تسجيل الخروج:", error);
    }
  };

  return (
    <nav className="bg-prime-cream text-prime-dark font-arabic z-40 shadow-md shadow-prime-rust/10 border-b border-prime-terracotta/30">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16 sm:h-20">
        {/* زر القائمة للموبايل */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="فتح القائمة"
          className="lg:hidden bg-prime-sand p-2 rounded-md text-prime-dark hover:bg-prime-terracotta/30 transition"
        >
          <Menu size={22} />
        </button>

        <h2 className="text-lg sm:text-2xl font-bold text-prime-dark">
          مرحبًا بك أيها المشرف
        </h2>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="تسجيل الخروج"
          className="flex items-center gap-2 bg-prime-terracotta text-white font-medium
            px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm sm:text-lg
            hover:bg-prime-rust active:bg-prime-rust transition"
        >
          تسجيل الخروج
          <FiLogOut className="w-4 h-4 sm:w-5 sm:h-5 rtl:-scale-x-100" />
        </button>
      </div>
    </nav>
  );
}
