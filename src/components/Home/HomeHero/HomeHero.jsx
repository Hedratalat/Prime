import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../Reveal/Reveal";

const HERO_VIDEO = ""; // لو تم توفير فديو استخدمه
// ملفات public بتتنادى من الجذر بدون كلمة public
const HERO_IMAGE = "/01_Hero_Restaurant.png";
const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80";

// الفيديو بيملا المساحة، والصورة بتتعرض كاملة من غير قص أو زوم (من ناحية نهاية السطر)
const videoCls = "absolute inset-0 -z-20 h-full w-full object-cover";
const imageCls =
  "absolute inset-y-0 end-0 -z-20 h-full w-full object-contain md:w-[70%] md:object-[right_center] md:rtl:object-[left_center]";

export default function HomeHero() {
  const { t } = useTranslation();

  return (
    <section className="bg-prime-cream pt-[72px]">
      <div className="relative isolate flex min-h-[26rem] items-center overflow-hidden bg-prime-dark md:min-h-[32rem] lg:min-h-[36rem]">
        {HERO_VIDEO ? (
          <video
            className={videoCls}
            src={HERO_VIDEO}
            poster={HERO_IMAGE}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        ) : (
          <img
            src={HERO_IMAGE}
            onError={(e) => {
              const el = e.currentTarget;
              if (!el.dataset.fb) {
                el.dataset.fb = "1";
                el.src = HERO_FALLBACK;
              }
            }}
            alt=""
            className={imageCls}
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-prime-dark/75 md:bg-transparent md:bg-gradient-to-l md:from-prime-dark md:via-prime-dark/85 md:to-transparent md:ltr:bg-gradient-to-r"
        />

        <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-10">
          <div className="max-w-lg md:max-w-xl">
            <Reveal>
              <span className="mb-6 block h-0.5 w-14 bg-prime-terracotta" />
            </Reveal>
            <Reveal delay={120}>
              <h1 className="text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                {t("home.hero.title")}
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="mt-5 text-base leading-[2.1] text-white/85 md:text-lg">
                {t("home.hero.text")}
              </p>
            </Reveal>
            <Reveal delay={360}>
              <Link
                to="/services"
                className="mt-8 inline-flex items-center gap-3 rounded-lg bg-prime-terracotta px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg"
              >
                {t("home.hero.button")}
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-none stroke-current rtl:rotate-180"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
