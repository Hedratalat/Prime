import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { collection, getDocs } from "firebase/firestore";
import Navbar from "../components/Navbar/Navbar";
import Reveal from "../components/Reveal/Reveal";
import Footer from "../components/Footer/Footer";
import { db } from "../../firebase";

/* 
   الطريقة الأولى: لوجوهات ثابتة من الكود
   حط الصورة في public أو src واستوردها، وضيف سطر هنا.
   category: "operation" (التشغيل) أو "marketing" (التسويق)

   import silw from "../assets/partners/silw.png";
   { name: "SILW", category: "operation", logo: silw },
 */
const STATIC_PARTNERS = [
  // { name: "SILW", category: "operation", logo: silw },
  { name: "basiouny", category: "operation", logo: "/basiouny.png" },
  { name: "رواش", category: "operation", logo: "/ام رورش.jpeg" },
  { name: "roastery", category: "marketing", logo: "/cafe.jpeg" },

  {
    name: "سلطان السمك",
    category: "marketing",
    logo: "/سلطان السمك.png",
  },
];

const COLLECTION = "partners";

const GROUPS = [
  { id: "operation", logoCls: "h-32 md:h-44" },
  { id: "marketing", logoCls: "h-28 md:h-36" },
];

/* 
   عناصر مشتركة (نفس اللي في باقي الصفحات)
 */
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

function LogoCard({ partner, logoCls }) {
  return (
    <figure
      title={partner.name}
      className="flex items-center justify-center p-3 transition-transform duration-300 hover:-translate-y-1 md:p-4"
    >
      <img
        src={partner.logo}
        alt={partner.name}
        loading="lazy"
        draggable="false"
        className={`w-full object-contain mix-blend-multiply ${logoCls}`}
      />
    </figure>
  );
}

function SkeletonGrid({ count = 5 }) {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-2xl bg-prime-sand/70 md:h-32"
        />
      ))}
    </div>
  );
}

/* 
   الصفحة: شركاء النجاح
 */
export default function Partners() {
  const { t } = useTranslation();
  const [remote, setRemote] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDocs(collection(db, COLLECTION));
        if (cancelled) return;
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((p) => p.logo && p.category);
        setRemote(rows);
      } catch (err) {
        // لو فيه مشكلة في Firebase بنكمل بالصور الثابتة بس
        console.error("Failed to load partners:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // دمج الثابت مع Firebase، والترتيب بالـ order (من غير الحاجة لـ index)
  const all = [
    ...STATIC_PARTNERS.map((p, i) => ({ ...p, id: `s-${i}`, order: i })),
    ...remote.map((p) => ({ ...p, order: Number(p.order ?? 1000) })),
  ];
  const byGroup = (id) =>
    all.filter((p) => p.category === id).sort((a, b) => a.order - b.order);

  const total = all.length;

  return (
    <>
      <Navbar />
      <section className="overflow-hidden bg-prime-cream pt-[72px] font-arabic text-prime-dark ltr:font-latin">
        {/* ============ الهيرو ============ */}
        <div className="relative isolate overflow-hidden bg-prime-dark pb-28 pt-16 lg:pb-40 lg:pt-24">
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
            className="absolute -end-20 bottom-[-6rem] -z-10 h-72 w-72 rounded-full border-[28px] border-white/5 lg:h-96 lg:w-96"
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
          <span
            aria-hidden="true"
            className="font-latin pointer-events-none absolute bottom-10 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap text-[4.5rem] font-extrabold leading-none text-white/[0.07] md:bottom-14 md:text-[10rem] lg:bottom-16 lg:text-[12rem]"
          >
            PARTNERS
          </span>

          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <Reveal>
              <Eyebrow light>{t("partners.hero.eyebrow")}</Eyebrow>
            </Reveal>
            <Reveal delay={150}>
              <h2 className="max-w-3xl text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                {t("partners.hero.title")}{" "}
                <span className="text-prime-terracotta">
                  {t("partners.hero.highlight")}
                </span>
              </h2>
            </Reveal>
            <Reveal delay={300}>
              <p className="mt-5 max-w-xl text-base leading-[2.1] text-white/80 md:text-lg">
                {t("partners.hero.text")}
              </p>
            </Reveal>
            <Reveal delay={420}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Btn href="#partners-list">{t("partners.hero.button")}</Btn>
                <Btn to="/contact" variant="ghost">
                  {t("nav.contact")}
                </Btn>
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

        {/* ============ الشركاء ============ */}
        <div
          id="partners-list"
          className="mx-auto max-w-7xl scroll-mt-20 px-6 pt-6 lg:px-10 lg:pt-10"
        >
          <Reveal>
            <Eyebrow>{t("partners.list.eyebrow")}</Eyebrow>
            <SectionTitle>{t("partners.list.title")}</SectionTitle>
          </Reveal>

          {GROUPS.map((g, gi) => {
            const items = byGroup(g.id);
            if (!loading && items.length === 0) return null;
            return (
              <div
                key={g.id}
                className="mt-8 border-t-2 border-prime-sand pt-8 lg:mt-10 lg:pt-10"
              >
                <Reveal delay={gi * 80}>
                  <h3 className="mb-6 text-lg font-extrabold md:text-2xl">
                    {t(`partners.groups.${g.id}`)}
                  </h3>
                </Reveal>

                {loading && items.length === 0 ? (
                  <SkeletonGrid />
                ) : (
                  <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
                    {items.map((p, i) => (
                      <Reveal key={p.id} delay={(i % 5) * 90}>
                        <LogoCard partner={p} logoCls={g.logoCls} />
                      </Reveal>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {!loading && total === 0 && (
            <p className="mt-10 rounded-3xl bg-white/60 p-8 text-center text-sm font-semibold text-prime-dark/70 md:text-base">
              {t("partners.empty")}
            </p>
          )}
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
                {t("partners.cta.title")}
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-sm leading-[2.1] text-white/85 md:text-base">
                {t("partners.cta.text")}
              </p>
              <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-block bg-prime-terracotta px-8 py-3.5 text-center text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg"
                >
                  {t("nav.contact")}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <Footer />
    </>
  );
}
