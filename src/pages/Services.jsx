import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar/Navbar";
import Reveal from "../components/Reveal/Reveal";
import Footer from "../components/Footer/Footer";

/* ترتيب الخدمات التسعة زي ملف العميل. الكلام في ar.json و en.json
   الصور في public/images/services/{id}.jpg */
const SERVICE_IDS = [
  "assess",
  "idea",
  "menu",
  "kitchen",
  "ops",
  "team",
  "marketing",
  "launch",
  "maintenance",
];

const HERO_IMAGE = "/public/services-images/services/services-hero.jfif";
const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80";

const imageOf = (id) => `/services-images/services/${id}.jpg`;

/* عناصر مشتركة */
function Eyebrow({ children, light = false }) {
  const color = light ? "text-prime-orange" : "text-prime-terracotta";
  const line = light ? "bg-prime-orange" : "bg-prime-terracotta";
  return (
    <span
      className={`font-latin inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] ${color}`}
    >
      <span className={`h-px w-10 ${line}`} />
      {children}
    </span>
  );
}

function Btn({ href, onClick, children }) {
  return (
    <a
      href={href}
      onClick={onClick}
      className="inline-block bg-prime-terracotta px-8 py-3.5 text-center text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg"
    >
      {children}
    </a>
  );
}

function ArrowLink({ to, href, onClick, children }) {
  const cls =
    "group inline-flex items-center gap-3 border-b-2 border-prime-terracotta pb-1 text-base font-bold text-prime-terracotta transition-colors hover:text-prime-rust hover:border-prime-rust";
  const arrow = (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-none stroke-current transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
  return to ? (
    <Link to={to} className={cls}>
      {children}
      {arrow}
    </Link>
  ) : (
    <a href={href} onClick={onClick} className={cls}>
      {children}
      {arrow}
    </a>
  );
}

/* ------------------------------------------------------------------
   الصفحة: خدمات برايم التسعة
------------------------------------------------------------------- */
export default function Services() {
  const { t } = useTranslation();

  const scrollToSections = (e) => {
    e.preventDefault();
    document.getElementById("sections")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <Navbar />
      <section className="overflow-hidden bg-prime-cream pt-[72px] font-arabic text-prime-dark ltr:font-latin">
        {/* ============ الهيرو (زي ما هو) ============ */}
        <div className="relative isolate overflow-hidden bg-prime-dark pb-20 pt-14 lg:pb-28 lg:pt-20">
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
                <Eyebrow light>{t("services.hero.eyebrow")}</Eyebrow>
              </Reveal>
              <Reveal delay={120}>
                <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                  {t("services.hero.title")}
                  <span className="block text-prime-terracotta">
                    {t("services.hero.highlight")}
                  </span>
                </h2>
              </Reveal>
              <Reveal delay={240}>
                <p className="mt-5 max-w-xl text-base leading-[2.1] text-white/80 md:text-lg">
                  {t("services.hero.text")}
                </p>
              </Reveal>
              <Reveal delay={360}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Btn href="#sections" onClick={scrollToSections}>
                    {t("services.hero.button")}
                  </Btn>
                </div>
              </Reveal>
            </div>

            {/* صورة الواجهة */}
            <Reveal
              direction="end"
              delay={200}
              className="relative mx-auto w-full max-w-sm lg:max-w-md"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-y-4 rounded-3xl border-2 border-prime-terracotta rtl:-translate-x-4 ltr:translate-x-4"
              />
              <img
                src={HERO_IMAGE}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = HERO_FALLBACK;
                }}
                alt={t("services.hero.imageAlt")}
                className="relative h-72 w-full rounded-3xl bg-prime-sand object-cover shadow-2xl md:h-[26rem]"
              />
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

        {/* ============ الخدمات ============ */}
        <div
          id="sections"
          className="mx-auto mt-12 max-w-7xl scroll-mt-24 px-6 lg:mt-16 lg:px-10"
        >
          <Reveal>
            <div className="pb-10 lg:pb-14">
              <Eyebrow>{t("services.list.eyebrow")}</Eyebrow>
              <h2 className="mt-5 text-2xl font-extrabold text-prime-dark md:text-4xl">
                {t("services.list.title")}
              </h2>
            </div>
          </Reveal>

          {SERVICE_IDS.map((id, i) => {
            const flip = i % 2 === 1;
            const title = t(`services.items.${id}.title`);
            return (
              <article
                key={id}
                className="grid items-center gap-8 border-t border-prime-dark/15 py-12 lg:grid-cols-2 lg:gap-20 lg:py-20"
              >
                <Reveal
                  direction={flip ? "end" : "start"}
                  className={flip ? "lg:order-2" : ""}
                >
                  <img
                    src={imageOf(id)}
                    alt={title}
                    width="1672"
                    height="941"
                    loading={i === 0 ? "eager" : "lazy"}
                    className="aspect-[4/3] w-full bg-prime-sand object-cover"
                  />
                </Reveal>

                <Reveal delay={150}>
                  <div className="max-w-xl">
                    <span className="font-latin text-sm font-semibold tracking-[0.3em] text-prime-terracotta">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-3 block h-px w-12 bg-prime-terracotta" />
                    <h3 className="mt-6 text-2xl font-extrabold leading-[1.5] text-prime-dark md:text-4xl">
                      {title}
                    </h3>
                    <p className="mt-5 text-base leading-[2.2] text-prime-dark/75 md:text-lg">
                      {t(`services.items.${id}.text`)}
                    </p>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>

        {/* ============ دعوة للتواصل ============ */}
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
          <Reveal direction="scale">
            <div
              className="relative overflow-hidden rounded-3xl bg-prime-dark px-8 py-12 text-center
             text-white shadow-xl md:px-16 md:py-16"
            >
              <div
                aria-hidden="true"
                className="absolute -end-16 -top-16 h-56 w-56 rounded-full border-[22px] border-white/10"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-20 -start-10 h-60 w-60 rounded-full bg-prime-terracotta/30 blur-3xl"
              />
              <h2 className="relative text-2xl font-extrabold leading-[1.6] md:text-4xl">
                {t("services.cta.title")}
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-sm leading-[2.1] text-white/85 md:text-base">
                {t("services.cta.text")}
              </p>
              <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-block bg-prime-terracotta px-8 py-3.5 text-center text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg"
                >
                  {t("services.cta.button")}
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
