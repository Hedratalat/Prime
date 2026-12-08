import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar/Navbar";

/* ترتيب المسارات ومدتها بالأيام. كل الكلام في ar.json و en.json */
const PACKAGES = [
  { id: "build", days: 10 },
  { id: "setup", days: 15 },
  { id: "recovery", days: 25 },
  { id: "complete", days: 25 },
  { id: "pro", days: 60 },
];

const THEMES = {
  assess: {
    card: "bg-prime-dark text-white",
    sub: "text-white/75",
    line: "border-white/15",
    num: "text-white/[0.06]",
    dot: "bg-prime-dark",
  },
  idea: {
    card: "bg-prime-terracotta text-white",
    sub: "text-white/90",
    line: "border-white/25",
    num: "text-white/10",
    dot: "bg-prime-terracotta",
  },
  menu: {
    card: "bg-prime-orange text-white",
    sub: "text-white/90",
    line: "border-white/25",
    num: "text-white/10",
    dot: "bg-prime-orange",
  },
  kitchen: {
    card: "bg-prime-gold text-prime-dark",
    sub: "text-prime-dark/80",
    line: "border-prime-dark/20",
    num: "text-prime-dark/10",
    dot: "bg-prime-gold",
  },
  ops: {
    card: "bg-prime-rust text-white",
    sub: "text-white/90",
    line: "border-white/25",
    num: "text-white/10",
    dot: "bg-prime-rust",
  },
};

/* أيقونات (stroke) */
const ICONS = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />
    </>
  ),
  chev: <path d="M6 9l6 6 6-6" />,
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} fill-none stroke-current`}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const pad = (n) => String(n).padStart(2, "0");

/* كل مسار بلون من ألوان البراند (بنستخدم نفس THEMES) */
const PATH_THEME = {
  build: "idea",
  setup: "menu",
  recovery: "ops",
  complete: "kitchen",
  pro: "assess",
};
const isLight = (key) => key === "kitchen";

/* ------------------------------------------------------------------
   Reveal / Counter / عناصر مشتركة (نفس اللي في About و Contact)
------------------------------------------------------------------- */
function Reveal({ children, delay = 0, direction = "up", className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden = {
    up: "translate-y-10",
    end: "rtl:-translate-x-10 ltr:translate-x-10",
    scale: "scale-95",
  }[direction];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        shown
          ? "translate-y-0 scale-100 opacity-100 rtl:translate-x-0 ltr:translate-x-0"
          : `opacity-0 ${hidden}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

function Counter({ to, prefix = "" }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVal(to);
      return;
    }
    let raf;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1400;
        const tick = (now) => {
          const t = Math.min((now - start) / dur, 1);
          setVal(Math.round(to * (1 - Math.pow(1 - t, 3))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref} dir="ltr" className="font-latin">
      {prefix}
      {val}
    </span>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="mb-6">
      <h2 className="font-arabic text-2xl font-extrabold text-prime-dark ltr:font-latin md:text-4xl">
        {children}
      </h2>
      <span className="mt-3 block h-1 w-14 bg-prime-terracotta" />
    </div>
  );
}

function Eyebrow({ children, light = false }) {
  const color = light ? "text-prime-orange" : "text-prime-terracotta";
  const line = light ? "bg-prime-orange" : "bg-prime-terracotta";
  return (
    <span
      className={`font-latin mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] ${color}`}
    >
      <span className={`h-px w-10 ${line}`} />
      {children}
    </span>
  );
}

function Btn({ to, href, variant = "primary", children }) {
  const styles = {
    primary:
      "bg-prime-terracotta text-white shadow-md hover:bg-prime-rust hover:shadow-lg px-8 py-3.5",
    ghost:
      "border-2 border-white/40 text-white hover:border-white hover:bg-white/10 px-8 py-3",
  }[variant];
  const cls = `inline-block text-center text-base font-bold transition-all ${styles}`;
  return to ? (
    <Link to={to} className={cls}>
      {children}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {children}
    </a>
  );
}

/* ------------------------------------------------------------------
   الصفحة: المسارات الجاهزة
------------------------------------------------------------------- */
export default function Packages() {
  const { t } = useTranslation();
  const packages = PACKAGES.map((p) => ({
    ...p,
    ...t(`packages.items.${p.id}`, { returnObjects: true }),
  }));

  const [pkgId, setPkgId] = useState(PACKAGES[0].id);
  const [mOpen, setMOpen] = useState(PACKAGES[0].id); // أكورديون الموبايل
  const [showAll, setShowAll] = useState(false);
  const idx = packages.findIndex((p) => p.id === pkgId);
  const pkg = packages[idx];
  const themeKey = PATH_THEME[pkg.id];
  const theme = THEMES[themeKey];

  const days = packages.map((p) => p.days);
  const stats = [
    { to: packages.length, label: t("packages.stats.paths") },
    {
      text: `${Math.min(...days)}–${Math.max(...days)}`,
      latin: true,
      label: t("packages.stats.days"),
    },
    {
      to: Math.max(...packages.map((p) => p.features.length)),
      label: t("packages.stats.items"),
    },
    { text: t("packages.stats.free"), label: t("packages.stats.consult") },
  ];

  const goPath = (id) => {
    setPkgId(id);
    setMOpen(id);
    setShowAll(false);
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    setTimeout(() => {
      document
        .getElementById(mobile ? `path-${id}` : "packages")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <>
      <Navbar />
      <section className="overflow-hidden bg-prime-cream pt-[72px] font-arabic text-prime-dark ltr:font-latin">
        <style>{`
          @keyframes prime-pop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
          .prime-pop { animation: prime-pop .45s ease-out both; }
          .prime-hide-scroll { scrollbar-width: none; }
          .prime-hide-scroll::-webkit-scrollbar { display: none; }
          @media (prefers-reduced-motion: reduce) { .prime-pop { animation: none; } }
        `}</style>

        {/* ============ الهيرو ============ */}
        <div className="relative isolate overflow-hidden bg-prime-dark pb-32 pt-14 lg:pb-40 lg:pt-20">
          <div
            aria-hidden="true"
            className="absolute -end-24 -top-24 -z-10 h-80 w-80 rounded-full bg-prime-terracotta/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 start-0 -z-10 h-96 w-96 rounded-full bg-prime-orange/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[1.15fr_1fr] lg:px-10">
            <div>
              <Reveal>
                <Eyebrow light>{t("packages.hero.eyebrow")}</Eyebrow>
              </Reveal>
              <Reveal delay={120}>
                <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                  {t("packages.hero.title")}
                  <span className="block text-prime-terracotta">
                    {t("packages.hero.highlight")}
                  </span>
                </h2>
              </Reveal>
              <Reveal delay={240}>
                <p className="mt-5 max-w-xl text-base leading-[2.1] text-white/80 md:text-lg">
                  {t("packages.hero.text", { total: packages.length })}
                </p>
              </Reveal>
              <Reveal delay={360}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Btn href="#packages">{t("packages.hero.button")}</Btn>
                  <Btn to="/services" variant="ghost">
                    {t("packages.hero.services")}
                  </Btn>
                </div>
              </Reveal>
            </div>

            {/* خريطة المسارات */}
            <Reveal direction="end" delay={200} className="relative">
              <div className="absolute -bottom-8 -end-8 h-48 w-48 rounded-full border-[20px] border-white/10" />
              <div className="relative rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm md:p-6">
                <p className="font-latin mb-3 px-3 text-xs font-semibold uppercase tracking-[0.3em] text-prime-orange">
                  Path map
                </p>
                <ul>
                  {packages.map((pk, i) => {
                    const k = PATH_THEME[pk.id];
                    return (
                      <li key={pk.id}>
                        <button
                          type="button"
                          onClick={() => goPath(pk.id)}
                          className="flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-white/10"
                        >
                          <span
                            className={`font-latin flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-2 ring-white/20 ${THEMES[k].dot} ${isLight(k) ? "text-prime-dark" : "text-white"}`}
                          >
                            {pad(i + 1)}
                          </span>
                          <span className="flex-1 text-sm font-bold text-white md:text-base">
                            {pk.short}
                          </span>
                          <span className="text-xs text-white/60">
                            {pk.duration}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-12 w-full text-prime-cream ltr:-scale-x-100 lg:h-20"
          >
            <path
              fill="currentColor"
              d="M0 80V40C240 0 480 0 720 30s480 40 720 0v50z"
            />
          </svg>
        </div>

        {/* ============ شريط الأرقام ============ */}
        <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-6 lg:-mt-20 lg:px-10">
          <Reveal>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-prime-sand shadow-xl lg:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="flex flex-col items-center bg-white px-4 py-7 text-center md:py-9"
                >
                  <span className="text-3xl font-extrabold text-prime-terracotta md:text-5xl">
                    {s.latin ? (
                      <span dir="ltr" className="font-latin">
                        {s.text}
                      </span>
                    ) : s.text ? (
                      s.text
                    ) : (
                      <Counter to={s.to} />
                    )}
                  </span>
                  <span className="mt-2 text-xs font-semibold leading-[1.9] text-prime-dark/75 md:text-sm">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* ============ المسارات ============ */}
        <div
          id="packages"
          className="mx-auto mt-24 max-w-7xl scroll-mt-20 px-6 lg:px-10"
        >
          <Reveal>
            <Eyebrow>{t("packages.list.eyebrow")}</Eyebrow>
            <SectionTitle>{t("packages.list.title")}</SectionTitle>
            <p className="max-w-xl text-sm leading-[2.1] text-prime-dark/80 md:text-base">
              {t("packages.list.text")}
            </p>
          </Reveal>

          {/* ===== موبايل وتابلت: أكورديون (كل مسار يفتح تحته مباشرة) ===== */}
          <div className="mt-8 space-y-4 lg:hidden">
            {packages.map((p, i) => {
              const k = PATH_THEME[p.id];
              const th = THEMES[k];
              const light = isLight(k);
              const open = mOpen === p.id;
              const list =
                showAll || p.features.length <= 6
                  ? p.features
                  : p.features.slice(0, 5);
              return (
                <Reveal key={p.id} delay={i * 80}>
                  <article
                    id={`path-${p.id}`}
                    className="scroll-mt-24 overflow-hidden rounded-3xl shadow-lg"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`path-body-${p.id}`}
                      onClick={() => {
                        setMOpen(open ? null : p.id);
                        setShowAll(false);
                      }}
                      className={`relative flex w-full items-center gap-4 p-5 text-start ${th.card}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`font-latin pointer-events-none absolute -bottom-4 -end-1 select-none text-7xl font-extrabold leading-none ${th.num}`}
                      >
                        {pad(i + 1)}
                      </span>
                      <span className="relative flex-1">
                        <span
                          className={`font-latin block text-[10px] font-bold tracking-[0.25em] ${th.sub}`}
                        >
                          PATH {pad(i + 1)}
                        </span>
                        <span className="mt-1 block text-lg font-extrabold leading-[1.5]">
                          {p.short}
                        </span>
                        <span
                          className={`mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold ${th.sub}`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Icon name="clock" className="h-4 w-4" />
                            {p.duration}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Icon name="list" className="h-4 w-4" />
                            {t("packages.itemCount", {
                              count: p.features.length,
                            })}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ${
                          light
                            ? "bg-prime-dark text-prime-gold"
                            : "bg-white/20 text-white"
                        } ${open ? "rotate-180" : ""}`}
                      >
                        <Icon name="chev" />
                      </span>
                    </button>

                    <div
                      id={`path-body-${p.id}`}
                      className={`grid bg-white transition-[grid-template-rows] duration-300 ease-out ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div
                        className={`overflow-hidden transition-[visibility] duration-300 ${
                          open ? "visible" : "invisible"
                        }`}
                      >
                        <div className="p-5">
                          <p className="text-sm leading-[2.1] text-prime-dark/85">
                            <span className="block font-extrabold text-prime-terracotta">
                              {p.forWhoLabel}
                            </span>
                            {p.forWho}
                          </p>

                          <div className="mt-4 grid gap-2">
                            {[
                              {
                                icon: "clock",
                                label: t("packages.labels.duration"),
                                value: p.duration,
                              },
                              {
                                icon: "pin",
                                label: t("packages.labels.visits"),
                                value: p.visits,
                              },
                            ].map((f) => (
                              <div
                                key={f.label}
                                className="flex items-center gap-3 rounded-2xl bg-prime-cream/70 p-3"
                              >
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${th.dot} ${light ? "text-prime-dark" : "text-white"}`}
                                >
                                  <Icon
                                    name={f.icon}
                                    className="h-[18px] w-[18px]"
                                  />
                                </span>
                                <span className="text-sm font-bold leading-[1.8]">
                                  <span className="block text-[11px] font-semibold text-prime-dark/60">
                                    {f.label}
                                  </span>
                                  {f.value}
                                </span>
                              </div>
                            ))}
                          </div>

                          <h4 className="mt-6 text-base font-extrabold">
                            {t("packages.labels.includes")}
                          </h4>
                          <ul className="mt-2">
                            {list.map((f, n) => (
                              <li
                                key={f.title}
                                className="flex items-start gap-3 border-b border-prime-sand py-3"
                              >
                                <span
                                  className={`font-latin mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${th.dot} ${light ? "text-prime-dark" : "text-white"}`}
                                >
                                  {pad(n + 1)}
                                </span>
                                <span>
                                  <span className="block text-sm font-bold leading-[1.9]">
                                    {f.title}
                                  </span>
                                  {f.note && (
                                    <span className="block text-xs leading-[1.9] text-prime-dark/70">
                                      {f.note}
                                    </span>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {p.features.length > 6 && (
                            <button
                              type="button"
                              onClick={() => setShowAll(!showAll)}
                              className="mt-3 w-full rounded-2xl border-2 border-prime-sand py-3 text-sm font-bold text-prime-dark transition-colors hover:bg-prime-cream"
                            >
                              {showAll
                                ? t("packages.labels.hide")
                                : `${t("packages.labels.showAll")} (${p.features.length})`}
                            </button>
                          )}

                          <div className="mt-5 flex flex-col">
                            <Btn to="/contact">
                              {t("packages.labels.request")}
                            </Btn>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* ===== ديسكتوب: بطاقات + لوحة التفاصيل ===== */}
          <div className="hidden lg:block">
            {/* بطاقات المسارات */}
            <Reveal delay={120}>
              <div
                role="tablist"
                aria-label={t("nav.packages")}
                className="prime-hide-scroll -mx-6 mt-8 flex snap-x gap-4 overflow-x-auto px-6 py-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0"
              >
                {packages.map((p, i) => {
                  const k = PATH_THEME[p.id];
                  const th = THEMES[k];
                  const on = p.id === pkgId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setPkgId(p.id)}
                      className={`group relative flex min-h-[10.5rem] min-w-[11.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-2xl p-5 text-start transition-all duration-300 lg:min-w-0 ${th.card} ${
                        on
                          ? "-translate-y-1 shadow-2xl ring-4 ring-white"
                          : "opacity-80 shadow-md hover:-translate-y-1 hover:opacity-100"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`font-latin pointer-events-none absolute -bottom-5 -end-1 select-none text-7xl font-extrabold leading-none ${th.num}`}
                      >
                        {pad(i + 1)}
                      </span>
                      <span
                        className={`font-latin relative text-xs font-bold tracking-[0.25em] ${th.sub}`}
                      >
                        PATH {pad(i + 1)}
                      </span>
                      <span className="relative mt-3 flex-1 text-lg font-extrabold leading-[1.6]">
                        {p.short}
                      </span>
                      <span
                        className={`relative mt-4 flex items-center gap-2 border-t pt-3 text-xs font-bold ${th.line}`}
                      >
                        <Icon name="clock" className="h-4 w-4" />
                        {p.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* تفاصيل المسار */}
            <div
              key={pkg.id}
              role="tabpanel"
              className="prime-pop mt-4 overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div
                className={`relative overflow-hidden p-8 md:p-12 ${theme.card}`}
              >
                <span
                  aria-hidden="true"
                  className={`font-latin pointer-events-none absolute -bottom-10 -end-2 select-none text-[11rem] font-extrabold leading-none ${theme.num}`}
                >
                  {pad(idx + 1)}
                </span>
                <div className="relative max-w-2xl">
                  <span
                    className={`font-latin text-xs font-bold tracking-[0.3em] ${theme.sub}`}
                  >
                    PATH {pad(idx + 1)}
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold leading-[1.5] md:text-4xl">
                    {pkg.name}
                  </h3>
                  <p
                    className={`mt-4 text-sm leading-[2.1] md:text-base ${theme.sub}`}
                  >
                    <span className="block font-extrabold">
                      {pkg.forWhoLabel}
                    </span>
                    {pkg.forWho}
                  </p>
                </div>

                <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      icon: "clock",
                      label: t("packages.labels.duration"),
                      value: pkg.duration,
                    },
                    {
                      icon: "pin",
                      label: t("packages.labels.visits"),
                      value: pkg.visits,
                    },
                    {
                      icon: "list",
                      label: t("packages.labels.count"),
                      value: t("packages.itemCount", {
                        count: pkg.features.length,
                      }),
                    },
                  ].map((i) => (
                    <div
                      key={i.label}
                      className={`flex items-center gap-4 rounded-2xl p-4 ${isLight(themeKey) ? "bg-prime-dark/10" : "bg-white/15"}`}
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isLight(themeKey) ? "bg-prime-dark text-prime-gold" : "bg-white text-prime-dark"}`}
                      >
                        <Icon name={i.icon} />
                      </span>
                      <span>
                        <span
                          className={`block text-xs font-semibold ${theme.sub}`}
                        >
                          {i.label}
                        </span>
                        <span className="block text-sm font-bold leading-[1.8]">
                          {i.value}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 md:p-12">
                <h4 className="text-lg font-extrabold md:text-xl">
                  {t("packages.labels.includes")}
                </h4>
                <ul className="mt-4 grid gap-x-10 gap-y-1 md:grid-cols-2">
                  {pkg.features.map((f, n) => (
                    <li
                      key={f.title}
                      className="flex items-start gap-3 border-b border-prime-sand py-3.5"
                    >
                      <span
                        className={`font-latin mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${theme.dot} ${isLight(themeKey) ? "text-prime-dark" : "text-white"}`}
                      >
                        {pad(n + 1)}
                      </span>
                      <span>
                        <span className="block text-sm font-bold leading-[1.9] md:text-base">
                          {f.title}
                        </span>
                        {f.note && (
                          <span className="block text-xs leading-[1.9] text-prime-dark/70 md:text-sm">
                            {f.note}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-prime-dark/70">
                    {t("packages.labels.interested")}
                  </p>
                  <Btn to="/contact">{t("packages.labels.request")}</Btn>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ دعوة للتواصل ============ */}
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
          <Reveal direction="scale">
            <div className="relative overflow-hidden rounded-3xl bg-prime-dark px-8 py-12 text-center text-white shadow-xl md:px-16 md:py-16">
              <div
                aria-hidden="true"
                className="absolute -end-16 -top-16 h-56 w-56 rounded-full border-[22px] border-white/10"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-20 -start-10 h-60 w-60 rounded-full bg-prime-terracotta/30 blur-3xl"
              />
              <h2 className="relative text-2xl font-extrabold leading-[1.6] md:text-4xl">
                {t("packages.cta.title")}
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-sm leading-[2.1] text-white/85 md:text-base">
                {t("packages.cta.text")}
              </p>
              <div className="relative mt-8">
                <Btn to="/contact">{t("nav.contact")}</Btn>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
