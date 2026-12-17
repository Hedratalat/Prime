import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../../firebase";

/*
  الأدمن = حساب عنده دوكيمنت في users/{uid} فيه role: "admin".
  أي حساب تاني بيتعمل له signOut بهدوء من غير أي رسالة.
*/
export function useAdmin() {
  const [state, setState] = useState({ loading: true, isAdmin: false });

  useEffect(() => {
    let cancelled = false;

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (!cancelled) setState({ loading: false, isAdmin: false });
        return;
      }
      if (!cancelled) setState({ loading: true, isAdmin: false });
      try {
        // بيسجّل بيانات الحساب (من غير role) عشان تلاقيه في Firestore وتضيف له role بإيدك
        await setDoc(
          doc(db, "users", user.uid),
          {
            uid: user.uid,
            name: user.displayName || "",
            email: user.email || "",
            photoURL: user.photoURL || "",
            lastLogin: new Date().toISOString(),
          },
          { merge: true },
        ).catch((e) => console.error(e));
        const snap = await getDoc(doc(db, "users", user.uid));
        const ok = snap.exists() && snap.data().role === "admin";
        if (cancelled) return;
        if (ok) setState({ loading: false, isAdmin: true });
        else await signOut(auth); // هيرجع الـ callback بـ user = null
      } catch (err) {
        console.error(err);
        await signOut(auth).catch(() => {});
        if (!cancelled) setState({ loading: false, isAdmin: false });
      }
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  return state;
}

export function FullScreenLoader() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-prime-cream"
      role="status"
      aria-label="جارٍ التحميل"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-prime-sand border-t-prime-terracotta" />
    </div>
  );
}

/* صفحة 404 عادية: أي حد مش أدمن بيشوفها زي أي مسار مش موجود، من غير أي تلميح */
function NotFoundView() {
  return (
    <section
      dir="rtl"
      className="flex min-h-screen flex-col items-center justify-center bg-prime-cream px-6 text-center font-arabic text-prime-dark"
    >
      <span className="font-latin text-7xl font-extrabold text-prime-terracotta md:text-9xl">
        404
      </span>
      <h2 className="mt-4 text-xl font-extrabold md:text-3xl">
        الصفحة غير موجودة
      </h2>
      <Link
        to="/"
        className="mt-8 bg-prime-terracotta px-8 py-3 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust"
      >
        العودة إلى الرئيسية
      </Link>
    </section>
  );
}

/* بتلف صفحات الـ dashboard: لو مش أدمن بيشوف 404 بدل أي تحويل */
export default function AdminRoute({ children }) {
  const { loading, isAdmin } = useAdmin();

  if (loading) return <FullScreenLoader />;
  if (!isAdmin) return <NotFoundView />;
  return children ?? <Outlet />;
}
