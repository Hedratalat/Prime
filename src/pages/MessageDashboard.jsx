import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { FaWhatsapp } from "react-icons/fa";
import Reveal from "../components/Reveal/Reveal";
import { db } from "../../firebase";

/* نفس الكوليكشن اللي فورم صفحة التواصل بيكتب فيه */
const COLLECTION = "Messages";

const FILTERS = [
  { id: "all", label: "الكل" },
  { id: "unread", label: "غير المقروءة" },
  { id: "read", label: "المقروءة" },
];

const iconBtn =
  "inline-flex items-center gap-2 rounded-xl border-2 border-prime-sand px-4 py-2 text-sm font-bold transition-colors hover:bg-prime-cream disabled:cursor-not-allowed disabled:opacity-50";

/* أيقونات بسيطة */
const Svg = ({ children, className = "h-[18px] w-[18px]" }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} fill-none stroke-current`}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

/* رقم الواتساب: أرقام فقط بدون + أو 00، والرقم السعودي المحلي بيتحول لصيغة دولية */
function toWaNumber(phone) {
  let d = String(phone || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = "966" + d;
  return d;
}

/* التاريخ بالميلادي وبأرقام لاتينية */
const dateFmt = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  dateStyle: "medium",
  timeStyle: "short",
});
function fmtDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFmt.format(d);
}

function Info({ icon, label, children }) {
  return (
    <div className="flex min-w-0 items-start gap-4">
      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-prime-cream text-prime-terracotta">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-prime-dark/60">
          {label}
        </span>
        <span className="mt-1 block break-words text-sm font-bold md:text-base">
          {children}
        </span>
      </span>
    </div>
  );
}

export default function MessageDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: "ok" | "err", text }
  const [toDelete, setToDelete] = useState(null); // الرسالة المطلوب حذفها
  const cancelRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, COLLECTION));
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        // الأحدث أولًا
        .sort((a, b) =>
          String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
        );
      setItems(rows);
    } catch (err) {
      console.error(err);
      setMsg({
        type: "err",
        text: "تعذّر تحميل الرسائل، يُرجى التحقق من الاتصال بالإنترنت ومن صلاحيات الوصول.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* نافذة تأكيد الحذف: إغلاق بزر Esc ونقل التركيز إلى زر الإلغاء */
  useEffect(() => {
    if (!toDelete) return;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) setToDelete(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toDelete, busy]);

  const unreadCount = items.filter((m) => m.isRead !== true).length;
  const counts = {
    all: items.length,
    unread: unreadCount,
    read: items.length - unreadCount,
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (filter === "unread" && m.isRead === true) return false;
      if (filter === "read" && m.isRead !== true) return false;
      if (!q) return true;
      return [m.fullName, m.phone, m.email, m.project, m.service, m.message]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [items, filter, query]);

  const refresh = () => {
    setRefreshing(true);
    setMsg(null);
    load();
  };

  /* تمييز الرسالة كمقروءة / غير مقروءة */
  const toggleRead = async (m) => {
    const next = m.isRead !== true;
    setItems((list) =>
      list.map((x) => (x.id === m.id ? { ...x, isRead: next } : x)),
    );
    try {
      await updateDoc(doc(db, COLLECTION, m.id), { isRead: next });
    } catch (err) {
      console.error(err);
      setMsg({ type: "err", text: "تعذّر تحديث حالة الرسالة." });
      load();
    }
  };

  const confirmRemove = async () => {
    const m = toDelete;
    if (!m) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, COLLECTION, m.id));
      setItems((list) => list.filter((x) => x.id !== m.id));
      setMsg({ type: "ok", text: "تم حذف الرسالة." });
    } catch (err) {
      console.error(err);
      setMsg({ type: "err", text: "تعذّر حذف الرسالة." });
    } finally {
      setToDelete(null);
      setBusy(false);
    }
  };

  return (
    <section
      dir="rtl"
      className="min-h-screen bg-prime-cream font-arabic text-prime-dark"
    >
      {/* الهيدر */}
      <div className="bg-prime-dark px-6 py-10 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
          <Reveal>
            <span className="font-latin inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-prime-orange">
              <span className="h-px w-10 bg-prime-orange" />
              Dashboard
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white md:text-4xl">
              رسائل العملاء
            </h2>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {loading ? (
                <span className="text-sm text-white/70">
                  جارٍ تحميل الرسائل...
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-3 rounded-full bg-white/10 py-1.5 pe-2 ps-4 text-sm font-bold text-white">
                    إجمالي الرسائل
                    <span className="font-latin rounded-full bg-white px-3 py-0.5 text-sm font-extrabold text-prime-dark">
                      {counts.all}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-3 rounded-full bg-prime-terracotta py-1.5 pe-2 ps-4 text-sm font-bold text-white">
                    الرسائل غير المقروءة
                    <span className="font-latin rounded-full bg-white px-3 py-0.5 text-sm font-extrabold text-prime-terracotta">
                      {counts.unread}
                    </span>
                  </span>
                </>
              )}
            </div>
          </Reveal>

          <button
            type="button"
            onClick={refresh}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            <Svg>
              <path d="M20 12a8 8 0 1 1-2.3-5.7" />
              <path d="M20 4v5h-5" />
            </Svg>
            {refreshing ? "جارٍ التحديث..." : "تحديث"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10">
        {/* البحث والتصفية */}
        <Reveal>
          <div className="flex flex-col gap-4 rounded-3xl bg-white/60 p-5 shadow-xl md:flex-row md:items-center md:justify-between md:p-6">
            <div
              role="tablist"
              aria-label="تصفية الرسائل"
              className="flex flex-wrap gap-2"
            >
              {FILTERS.map((f) => {
                const on = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setFilter(f.id)}
                    className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${
                      on
                        ? "bg-prime-terracotta text-white shadow-md"
                        : "border-2 border-prime-sand hover:bg-prime-cream"
                    }`}
                  >
                    {f.label}{" "}
                    <span className="font-latin text-xs opacity-80">
                      ({counts[f.id]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-72">
              <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-prime-dark/50">
                <Svg>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </Svg>
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث بالاسم أو رقم الجوال أو البريد الإلكتروني..."
                className="w-full border-0 border-b-2 border-prime-sand bg-white/60 py-3 pe-4 ps-10 text-sm text-prime-dark outline-none transition-colors placeholder:text-prime-dark/40 focus:border-prime-terracotta focus:bg-white"
              />
            </div>
          </div>
        </Reveal>

        {msg && (
          <p
            role={msg.type === "err" ? "alert" : "status"}
            className={`mt-5 text-sm font-semibold ${
              msg.type === "err" ? "text-prime-orange" : "text-green-700"
            }`}
          >
            {msg.text}
          </p>
        )}

        {/* ============ القائمة ============ */}
        <div className="mt-8">
          {loading ? (
            <div className="space-y-5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-48 animate-pulse rounded-2xl bg-prime-sand/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-3xl bg-white/60 p-8 text-center text-sm font-semibold text-prime-dark/70 md:text-base">
              لا توجد رسائل بعد. ستظهر هنا الرسائل الواردة من نموذج صفحة
              التواصل.
            </p>
          ) : visible.length === 0 ? (
            <p className="rounded-3xl bg-white/60 p-8 text-center text-sm font-semibold text-prime-dark/70 md:text-base">
              لا توجد رسائل مطابقة للتصفية أو البحث.
            </p>
          ) : (
            <div className="space-y-6">
              {visible.map((m, i) => {
                const unread = m.isRead !== true;
                const wa = toWaNumber(m.phone);
                const waText = encodeURIComponent(
                  `مرحبًا ${m.fullName || ""}، شكرًا لتواصلك مع PRIME بخصوص: ${m.service || "استفسارك"}.`,
                );
                const mailSubject = encodeURIComponent(
                  "رد على رسالتك إلى PRIME",
                );
                return (
                  <Reveal key={m.id} delay={(i % 3) * 90}>
                    <article
                      className={`overflow-hidden rounded-2xl border-s-8 p-6 transition-shadow hover:shadow-xl md:p-8 ${
                        unread
                          ? "border-prime-terracotta bg-white shadow-lg"
                          : "border-green-600 bg-green-100/80 shadow-sm"
                      }`}
                    >
                      {/* الاسم والتاريخ */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold md:text-xl">
                            {m.fullName || "—"}
                            {unread ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-prime-terracotta px-3 py-1 text-xs font-bold text-white">
                                <span className="h-2 w-2 rounded-full bg-white" />
                                غير مقروءة
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                                <Svg className="h-3.5 w-3.5">
                                  <path d="M5 12l4 4 10-10" />
                                </Svg>
                                مقروءة
                              </span>
                            )}
                          </h3>
                          <p className="mt-2 text-xs text-prime-dark/60">
                            {fmtDate(m.createdAt)}
                            {m.lang && (
                              <>
                                {" · "}
                                {String(m.lang).startsWith("ar")
                                  ? "أُرسلت من النسخة العربية"
                                  : "أُرسلت من النسخة الإنجليزية"}
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* البيانات */}
                      <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                        <Info
                          label="رقم الجوال"
                          icon={
                            <Svg>
                              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z" />
                            </Svg>
                          }
                        >
                          <span dir="ltr" className="font-latin">
                            {m.phone || "—"}
                          </span>
                        </Info>
                        <Info
                          label="البريد الإلكتروني"
                          icon={
                            <Svg>
                              <rect x="3" y="5" width="18" height="14" rx="2" />
                              <path d="M3 7l9 6 9-6" />
                            </Svg>
                          }
                        >
                          <span dir="ltr" className="font-latin">
                            {m.email || "—"}
                          </span>
                        </Info>
                        <Info
                          label="المشروع / النشاط"
                          icon={
                            <Svg>
                              <path d="M4 20V8l8-4 8 4v12" />
                              <path d="M9 20v-6h6v6" />
                            </Svg>
                          }
                        >
                          {m.project || "—"}
                        </Info>
                        <Info
                          label="الخدمة المطلوبة"
                          icon={
                            <Svg>
                              <path d="M9 6h11M9 12h11M9 18h11" />
                              <circle cx="4.5" cy="6" r="1" />
                              <circle cx="4.5" cy="12" r="1" />
                              <circle cx="4.5" cy="18" r="1" />
                            </Svg>
                          }
                        >
                          {m.service || "—"}
                        </Info>
                      </div>

                      {/* نص الرسالة */}
                      <p
                        className={`mt-8 whitespace-pre-wrap break-words rounded-xl p-5 text-sm leading-[2.2] md:text-base ${
                          unread ? "bg-prime-cream" : "bg-white"
                        }`}
                      >
                        {m.message}
                      </p>

                      {/* الأزرار */}
                      <div className="mt-7 flex flex-wrap gap-3 border-t border-prime-dark/10 pt-6">
                        {wa && (
                          <a
                            href={`https://wa.me/${wa}?text=${waText}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90"
                          >
                            <FaWhatsapp className="h-[18px] w-[18px]" />
                            الرد عبر واتساب
                          </a>
                        )}
                        {m.phone && (
                          <a href={`tel:${m.phone}`} className={iconBtn}>
                            <Svg>
                              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z" />
                            </Svg>
                            الاتصال
                          </a>
                        )}
                        {m.email && (
                          <a
                            href={`mailto:${m.email}?subject=${mailSubject}`}
                            className={iconBtn}
                          >
                            <Svg>
                              <rect x="3" y="5" width="18" height="14" rx="2" />
                              <path d="M3 7l9 6 9-6" />
                            </Svg>
                            الرد بالبريد الإلكتروني
                          </a>
                        )}

                        <span className="flex-1" />

                        <button
                          type="button"
                          onClick={() => toggleRead(m)}
                          className={iconBtn}
                        >
                          <Svg>
                            <path d="M5 12l4 4 10-10" />
                          </Svg>
                          {unread ? "تعيين كمقروءة" : "تعيين كغير مقروءة"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setToDelete(m)}
                          className="inline-flex items-center gap-2 rounded-xl bg-prime-orange/10 px-4 py-2 text-sm font-bold text-prime-orange transition-colors hover:bg-prime-orange hover:text-white disabled:opacity-50"
                        >
                          <Svg>
                            <path d="M4 7h16M10 11v6M14 11v6" />
                            <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
                            <path d="M9 7V4h6v3" />
                          </Svg>
                          حذف
                        </button>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============ نافذة تأكيد الحذف ============ */}
      {toDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="presentation"
        >
          <style>{`
            @keyframes prime-fade { from { opacity: 0; } to { opacity: 1; } }
            @keyframes prime-modal { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }
            .prime-fade { animation: prime-fade .2s ease-out both; }
            .prime-modal { animation: prime-modal .25s ease-out both; }
            @media (prefers-reduced-motion: reduce) { .prime-fade, .prime-modal { animation: none; } }
          `}</style>
          <div
            className="prime-fade absolute inset-0 bg-prime-dark/60 backdrop-blur-sm"
            onClick={() => !busy && setToDelete(null)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="del-title"
            aria-describedby="del-desc"
            className="prime-modal relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="h-1.5 bg-prime-orange" />
            <div className="p-7 text-center md:p-9">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-prime-orange/10 text-prime-orange">
                <Svg className="h-8 w-8">
                  <path d="M4 7h16M10 11v6M14 11v6" />
                  <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
                  <path d="M9 7V4h6v3" />
                </Svg>
              </span>

              <h3
                id="del-title"
                className="mt-5 text-xl font-extrabold md:text-2xl"
              >
                تأكيد الحذف
              </h3>

              <div className="mt-5 rounded-2xl bg-prime-cream p-4 text-start">
                <p className="truncate text-base font-bold">
                  {toDelete.fullName || "—"}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-prime-dark/70">
                  {toDelete.message}
                </p>
              </div>

              <p
                id="del-desc"
                className="mt-4 text-sm leading-[2] text-prime-dark/80 md:text-base"
              >
                هل أنت متأكد من حذف هذه الرسالة؟ لا يمكن التراجع عن هذا الإجراء.
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  ref={cancelRef}
                  type="button"
                  disabled={busy}
                  onClick={() => setToDelete(null)}
                  className="flex-1 rounded-xl border-2 border-prime-dark/20 py-3 text-base font-bold transition-colors hover:bg-prime-sand disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={confirmRemove}
                  className="flex-1 rounded-xl bg-prime-orange py-3 text-base font-bold text-white shadow-md transition-colors hover:bg-prime-rust disabled:opacity-60"
                >
                  {busy ? "جارٍ الحذف..." : "نعم، احذف"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
