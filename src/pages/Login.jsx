import { useState } from "react";
import { Navigate } from "react-router-dom";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FaGoogle } from "react-icons/fa";
import { auth } from "../../firebase";
import { useAdmin } from "../components/AdminRoute/AdminRoute";

/* المسار اللي بيروحه الأدمن بعد الدخول. عدّله حسب مسار الـ dashboard عندك */
const DASHBOARD_PATH = "/dashboard";

export default function Login() {
  const { loading, isAdmin } = useAdmin();
  const [busy, setBusy] = useState(false);

  // لو الحساب أدمن بيدخل على طول. أي حساب تاني ما بيحصل له أي حاجة وبيفضل في نفس الصفحة
  if (!loading && isAdmin) return <Navigate to={DASHBOARD_PATH} replace />;

  const handleGoogle = async () => {
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error(err); // من غير أي رسالة للمستخدم
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-prime-cream px-6 font-arabic text-prime-dark"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white/70 p-8 text-center shadow-xl md:p-10">
        <span className="font-latin text-4xl font-semibold tracking-tight">
          Prime
        </span>
        <span className="mx-auto mt-3 block h-1 w-12 bg-prime-terracotta" />
        <h2 className="mt-6 text-xl font-extrabold">تسجيل الدخول</h2>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy || loading}
          className="mt-8 flex w-full items-center justify-center gap-3 bg-prime-terracotta px-6 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaGoogle className="h-[18px] w-[18px]" aria-hidden="true" />
          المتابعة باستخدام Google
        </button>
      </div>
    </section>
  );
}
