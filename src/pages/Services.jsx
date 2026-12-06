import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import { categories } from "../data/servicesData";

const THEMES = {
  assess: {
    card: "bg-prime-dark text-white",
    sub: "text-white/75",
    num: "text-white/[0.06]",
    icon: "bg-prime-terracotta text-white",
    dot: "bg-prime-dark",
  },
  idea: {
    card: "bg-prime-terracotta text-white",
    sub: "text-white/90",
    num: "text-white/10",
    icon: "bg-white/20 text-white",
    dot: "bg-prime-terracotta",
  },
  menu: {
    card: "bg-prime-orange text-white",
    sub: "text-white/90",
    num: "text-white/10",
    icon: "bg-white/20 text-white",
    dot: "bg-prime-orange",
  },
  kitchen: {
    card: "bg-gradient-to-br from-prime-terracotta to-prime-rust text-white",
    sub: "text-white/90",
    num: "text-white/10",
    icon: "bg-white/20 text-white",
    dot: "bg-gradient-to-br from-prime-terracotta to-prime-rust",
  },
  ops: {
    card: "bg-prime-rust text-white",
    sub: "text-white/90",
    num: "text-white/10",
    icon: "bg-white/20 text-white",
    dot: "bg-prime-rust",
  },
  team: {
    card: "bg-gradient-to-br from-prime-rust to-prime-dark text-white",
    sub: "text-white/85",
    num: "text-white/[0.07]",
    icon: "bg-white/20 text-white",
    dot: "bg-gradient-to-br from-prime-rust to-prime-dark",
  },
  launch: {
    card: "bg-gradient-to-br from-prime-terracotta to-prime-orange text-white",
    sub: "text-white/90",
    num: "text-white/10",
    icon: "bg-white/20 text-white",
    dot: "bg-gradient-to-br from-prime-terracotta to-prime-orange",
  },
};

/* أيقونات (stroke) */
const ICONS = {
  assess: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
    </>
  ),
  idea: (
    <>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />
    </>
  ),
  menu: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="18" r="1" />
    </>
  ),
  kitchen: (
    <>
      <path d="M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6z" />
      <path d="M2 11h20" />
      <path d="M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3" />
    </>
  ),
  ops: (
    <>
      <path d="M3 6h10M19 6h2" />
      <circle cx="16" cy="6" r="3" />
      <path d="M3 12h3M12 12h9" />
      <circle cx="9" cy="12" r="3" />
      <path d="M3 18h9M18 18h3" />
      <circle cx="15" cy="18" r="3" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.2c2.9.2 5 2.4 5 5.3" />
    </>
  ),
  launch: (
    <>
      <path d="M5 21V4" />
      <path d="M5 4h12l-2 4 2 4H5" />
    </>
  ),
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
    right: "translate-x-10",
    left: "-translate-x-10",
    scale: "scale-95",
  }[direction];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        shown
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : `opacity-0 ${hidden}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="mb-6">
      <h2 className="font-arabic text-2xl font-extrabold text-prime-dark md:text-4xl">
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
   الصفحة: أقسام خدمات برايم السبعة (النص من ملف الـ Word)
   النصوص في src/data/servicesData.js داخل categories (about)
------------------------------------------------------------------- */
export default function Services() {
  const goTo = (id) =>
    document
      .getElementById(`sec-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <>
      <Navbar />
      <section
        dir="rtl"
        className="overflow-hidden bg-prime-cream pt-[72px] font-arabic text-prime-dark"
      >
        {/* ============ الهيرو ============ */}
        <div className="relative isolate overflow-hidden bg-prime-dark pb-28 pt-14 lg:pb-36 lg:pt-20">
          <div
            aria-hidden="true"
            className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-prime-terracotta/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 right-0 -z-10 h-96 w-96 rounded-full bg-prime-orange/20 blur-3xl"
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
                <Eyebrow light>Our services</Eyebrow>
              </Reveal>
              <Reveal delay={120}>
                <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                  سبعة أقسام تغطي
                  <span className="block text-prime-terracotta">
                    رحلة مطعمك كاملة
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={240}>
                <p className="mt-5 max-w-xl text-base leading-[2.1] text-white/80 md:text-lg">
                  من تقييم الوضع وبناء الفكرة، إلى تجهيز المطبخ وتشغيل الفريق،
                  وحتى الافتتاح والمتابعة. نعمل معك في كل مرحلة.
                </p>
              </Reveal>
              <Reveal delay={360}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Btn href="#sections">استعرض الأقسام</Btn>
                  <Btn to="/packages" variant="ghost">
                    شاهد المسارات
                  </Btn>
                </div>
              </Reveal>
            </div>

            {/* خريطة الأقسام */}
            <Reveal direction="left" delay={200} className="relative">
              <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full border-[20px] border-white/10" />
              <div className="relative rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm md:p-6">
                <p className="font-latin mb-3 px-3 text-xs font-semibold uppercase tracking-[0.3em] text-prime-orange">
                  Service map
                </p>
                <ul>
                  {categories.map((c, i) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => goTo(c.id)}
                        className="flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-white/10"
                      >
                        <span
                          className={`font-latin flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-2 ring-white/20 text-white ${THEMES[c.id].dot}`}
                        >
                          {pad(i + 1)}
                        </span>
                        <span className="flex-1 text-sm font-bold text-white md:text-base">
                          {c.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-12 w-full text-prime-cream lg:h-20"
          >
            <path
              fill="currentColor"
              d="M0 80V40C240 0 480 0 720 30s480 40 720 0v50z"
            />
          </svg>
        </div>

        {/* ============ الأقسام ============ */}
        <div
          id="sections"
          className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-8 lg:px-10"
        >
          <Reveal>
            <Eyebrow>What we do</Eyebrow>
            <SectionTitle>أقسام خدماتنا</SectionTitle>
          </Reveal>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => {
              const t = THEMES[c.id];
              const last = i === categories.length - 1;
              return (
                <Reveal
                  key={c.id}
                  delay={(i % 3) * 100}
                  className={`h-full ${last ? "md:col-span-2 lg:col-span-3" : ""}`}
                >
                  <article
                    id={`sec-${c.id}`}
                    className={`group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl p-7 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:p-9 ${t.card}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`font-latin pointer-events-none absolute -bottom-8 -left-2 select-none text-[9rem] font-extrabold leading-none ${t.num}`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full ${t.icon}`}
                    >
                      <Icon name={c.id} className="h-7 w-7" />
                    </span>
                    <h3 className="relative mt-6 text-xl font-extrabold md:text-2xl">
                      {c.title}
                    </h3>
                    <p
                      className={`relative mt-4 text-sm leading-[2.1] md:text-base ${t.sub} ${last ? "max-w-3xl" : ""}`}
                    >
                      {c.about}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* ============ دعوة للتواصل ============ */}
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
          <Reveal direction="scale">
            <div className="relative overflow-hidden rounded-3xl bg-prime-dark px-8 py-12 text-center text-white shadow-xl md:px-16 md:py-16">
              <div
                aria-hidden="true"
                className="absolute -left-16 -top-16 h-56 w-56 rounded-full border-[22px] border-white/10"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-20 -right-10 h-60 w-60 rounded-full bg-prime-terracotta/30 blur-3xl"
              />
              <h2 className="relative text-2xl font-extrabold leading-[1.6] md:text-4xl">
                لست متأكدًا من أين تبدأ؟
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-sm leading-[2.1] text-white/85 md:text-base">
                اختر مسارًا جاهزًا يجمع لك الخدمات المناسبة لمرحلة مشروعك، أو
                أخبرنا عن مشروعك ونرشّح لك الأنسب.
              </p>
              <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Btn to="/packages">شاهد المسارات</Btn>
                <Btn to="/contact" variant="ghost">
                  تواصل معنا
                </Btn>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
