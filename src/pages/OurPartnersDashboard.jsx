import { useCallback, useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import Reveal from "../components/Reveal/Reveal";
import { db } from "../../firebase";

const COLLECTION = "partners";

const CATEGORIES = [
  { id: "operation", label: "التشغيل" },
  { id: "marketing", label: "التسويق" },
];

const EMPTY = { name: "", logo: "", category: "operation", order: "" };

const fieldCls =
  "w-full border-0 border-b-2 border-prime-sand bg-white/60 px-4 py-3 text-base text-prime-dark outline-none transition-colors placeholder:text-prime-dark/40 focus:border-prime-terracotta focus:bg-white";

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-full border border-prime-dark/15 text-prime-dark transition-colors hover:bg-prime-terracotta hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-prime-dark";

function Label({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-bold text-prime-dark"
    >
      {children}
    </label>
  );
}

const Svg = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-[18px] w-[18px] fill-none stroke-current"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export default function OurPartnersDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [toDelete, setToDelete] = useState(null); // الشريك المطلوب حذفه
  const formRef = useRef(null);
  const cancelRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, COLLECTION));
      setItems(
        snap.docs.map((d) => {
          const data = d.data();
          return { id: d.id, ...data, order: Number(data.order ?? 1000) };
        }),
      );
    } catch (err) {
      console.error(err);
      setMsg({
        type: "err",
        text: "تعذّر تحميل الشركاء، يُرجى التحقق من الاتصال.",
      });
    } finally {
      setLoading(false);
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

  const byCat = (id) =>
    items.filter((p) => p.category === id).sort((a, b) => a.order - b.order);

  const nextOrder = (cat) => {
    const list = byCat(cat);
    return list.length ? list[list.length - 1].order + 10 : 10;
  };

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const validLogo = (v) => /^(https?:\/\/|\/)/i.test(v.trim());

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    const name = form.name.trim();
    const logo = form.logo.trim();
    if (!name) return setMsg({ type: "err", text: "يُرجى كتابة اسم الشريك." });
    if (!validLogo(logo))
      return setMsg({
        type: "err",
        text: "يجب أن يبدأ رابط الصورة بـ https:// أو بـ / إذا كانت الصورة داخل مجلد public.",
      });

    const order =
      form.order === "" ? nextOrder(form.category) : Number(form.order);
    if (Number.isNaN(order))
      return setMsg({ type: "err", text: "يجب أن يكون الترتيب رقمًا." });

    const payload = { name, logo, category: form.category, order };
    setBusy(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, COLLECTION, editingId), payload);
        setMsg({ type: "ok", text: "تم حفظ التعديل بنجاح." });
      } else {
        await addDoc(collection(db, COLLECTION), payload);
        setMsg({ type: "ok", text: "تمت إضافة الشريك بنجاح." });
      }
      reset();
      await load();
    } catch (err) {
      console.error(err);
      setMsg({
        type: "err",
        text: "حدث خطأ أثناء الحفظ، يُرجى المحاولة مرة أخرى.",
      });
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      logo: p.logo || "",
      category: p.category,
      order: String(p.order),
    });
    setMsg(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const confirmRemove = async () => {
    const p = toDelete;
    if (!p) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, COLLECTION, p.id));
      if (editingId === p.id) reset();
      setMsg({ type: "ok", text: "تم حذف الشريك." });
      await load();
    } catch (err) {
      console.error(err);
      setMsg({ type: "err", text: "تعذّر الحذف." });
    } finally {
      setToDelete(null);
      setBusy(false);
    }
  };

  const move = async (p, dir) => {
    const list = byCat(p.category);
    const i = list.findIndex((x) => x.id === p.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];

    setBusy(true);
    try {
      const batch = writeBatch(db);
      next.forEach((x, n) =>
        batch.update(doc(db, COLLECTION, x.id), { order: (n + 1) * 10 }),
      );
      await batch.commit();
      await load();
    } catch (err) {
      console.error(err);
      setMsg({ type: "err", text: "تعذّر تغيير الترتيب." });
    } finally {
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
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <span className="font-latin inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-prime-orange">
              <span className="h-px w-10 bg-prime-orange" />
              Dashboard
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white md:text-4xl">
              إدارة شركاء النجاح
            </h2>
          </Reveal>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10">
        <div ref={formRef} className="scroll-mt-6">
          <Reveal>
            <form
              onSubmit={onSubmit}
              className="rounded-3xl bg-white/60 p-6 shadow-xl md:p-10"
            >
              <h2 className="mb-6 text-lg font-extrabold md:text-2xl">
                {editingId ? "تعديل شريك" : "إضافة شريك جديد"}
              </h2>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <Label htmlFor="name">اسم الشريك</Label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    placeholder="مثال: سلطان السمك"
                    className={fieldCls}
                  />
                </div>

                <div>
                  <Label htmlFor="category">التصنيف</Label>
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={onChange}
                    className={fieldCls}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="logo">رابط صورة الشعار (URL)</Label>
                  <input
                    id="logo"
                    name="logo"
                    dir="ltr"
                    value={form.logo}
                    onChange={onChange}
                    placeholder="https://..."
                    className={`${fieldCls} text-left`}
                  />
                </div>

                <div>
                  <Label htmlFor="order">
                    الترتيب (الرقم الأصغر يظهر أولًا)
                  </Label>
                  <input
                    id="order"
                    name="order"
                    type="number"
                    dir="ltr"
                    value={form.order}
                    onChange={onChange}
                    placeholder="اتركه فارغًا ليُضاف في النهاية"
                    className={`${fieldCls} text-left`}
                  />
                </div>
              </div>

              {/* معاينة اللوجو */}
              {form.logo.trim() && validLogo(form.logo) && (
                <div className="mt-6 flex items-center gap-4">
                  <span className="text-sm font-bold text-prime-dark/70">
                    معاينة:
                  </span>
                  <img
                    src={form.logo.trim()}
                    alt=""
                    className="h-20 w-32 rounded-xl bg-prime-sand object-contain p-2 mix-blend-multiply"
                    onError={(e) =>
                      (e.currentTarget.style.visibility = "hidden")
                    }
                    onLoad={(e) =>
                      (e.currentTarget.style.visibility = "visible")
                    }
                  />
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-prime-terracotta px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "جارٍ الحفظ..." : editingId ? "حفظ التعديل" : "إضافة"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={reset}
                    className="border-2 border-prime-dark/20 px-8 py-3 text-base font-bold transition-colors hover:bg-prime-sand"
                  >
                    إلغاء
                  </button>
                )}
              </div>

              {msg && (
                <p
                  role={msg.type === "err" ? "alert" : "status"}
                  className={`mt-4 text-sm font-semibold ${
                    msg.type === "err" ? "text-prime-orange" : "text-green-700"
                  }`}
                >
                  {msg.text}
                </p>
              )}
            </form>
          </Reveal>
        </div>

        {/* ============ القايمة ============ */}
        <div className="mt-12">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl bg-prime-sand/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-3xl bg-white/60 p-8 text-center text-sm font-semibold text-prime-dark/70 md:text-base">
              لا يوجد شركاء مضافون بعد. ابدأ باستخدام النموذج أعلاه.
            </p>
          ) : (
            CATEGORIES.map((c) => {
              const list = byCat(c.id);
              if (!list.length) return null;
              return (
                <div
                  key={c.id}
                  className="mt-10 border-t-2 border-prime-sand pt-8 first:mt-0 first:border-t-0 first:pt-0"
                >
                  <Reveal>
                    <h3 className="mb-6 text-lg font-extrabold md:text-2xl">
                      {c.label}{" "}
                      <span className="font-latin text-base text-prime-dark/50">
                        ({list.length})
                      </span>
                    </h3>
                  </Reveal>

                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((p, i) => (
                      <Reveal key={p.id} delay={(i % 3) * 90}>
                        <article
                          className={`rounded-2xl bg-white/70 p-5 shadow-md transition-shadow hover:shadow-xl ${
                            editingId === p.id
                              ? "ring-2 ring-prime-terracotta"
                              : ""
                          }`}
                        >
                          <div className="flex h-28 items-center justify-center rounded-xl bg-prime-cream">
                            <img
                              src={p.logo}
                              alt={p.name}
                              loading="lazy"
                              className="h-full w-full object-contain p-2 mix-blend-multiply"
                            />
                          </div>

                          <div className="mt-4 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="truncate text-base font-extrabold">
                                {p.name}
                              </h4>
                              <p className="mt-1 text-xs text-prime-dark/60">
                                الترتيب: {p.order}
                              </p>
                            </div>

                            <div className="flex shrink-0 gap-1.5">
                              <button
                                type="button"
                                aria-label="نقل للأعلى"
                                title="للأعلى"
                                disabled={busy || i === 0}
                                onClick={() => move(p, -1)}
                                className={iconBtn}
                              >
                                <Svg>
                                  <path d="M6 15l6-6 6 6" />
                                </Svg>
                              </button>
                              <button
                                type="button"
                                aria-label="نقل للأسفل"
                                title="للأسفل"
                                disabled={busy || i === list.length - 1}
                                onClick={() => move(p, 1)}
                                className={iconBtn}
                              >
                                <Svg>
                                  <path d="M6 9l6 6 6-6" />
                                </Svg>
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(p)}
                              className="flex-1 rounded-xl border-2 border-prime-sand py-2 text-sm font-bold transition-colors hover:bg-prime-cream"
                            >
                              تعديل
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setToDelete(p)}
                              className="flex-1 rounded-xl bg-prime-orange/10 py-2 text-sm font-bold text-prime-orange transition-colors hover:bg-prime-orange hover:text-white disabled:opacity-50"
                            >
                              حذف
                            </button>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>
              );
            })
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
                <svg
                  viewBox="0 0 24 24"
                  className="h-8 w-8 fill-none stroke-current"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M10 11v6M14 11v6" />
                  <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
                  <path d="M9 7V4h6v3" />
                </svg>
              </span>

              <h3
                id="del-title"
                className="mt-5 text-xl font-extrabold md:text-2xl"
              >
                تأكيد الحذف
              </h3>

              <div className="mt-5 flex items-center justify-center gap-3 rounded-2xl bg-prime-cream p-3">
                <img
                  src={toDelete.logo}
                  alt=""
                  className="h-12 w-16 object-contain mix-blend-multiply"
                  onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                />
                <span className="truncate text-base font-bold">
                  {toDelete.name}
                </span>
              </div>

              <p
                id="del-desc"
                className="mt-4 text-sm leading-[2] text-prime-dark/80 md:text-base"
              >
                هل أنت متأكد من حذف هذا الشريك؟ لا يمكن التراجع عن هذا الإجراء.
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
