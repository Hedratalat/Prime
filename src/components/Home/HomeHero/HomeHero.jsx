import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../Reveal/Reveal";

const HERO_VIDEO = "/home.mp4";
const HERO_IMAGE = "/01_Hero_Restaurant.png";
const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80";

/* الثانية اللي الفيديو بيبدأ منها (وبيرجع لها في كل لفة)،
   عشان النص الأبيض اللي في أول الفيديو ما يظهرش. عدّلها حسب الفيديو */
const START_AT = 1.7;

const videoCls = "absolute inset-0 -z-20 h-full w-full object-cover";
const imageCls =
  "absolute inset-0 -z-20 !h-full w-full object-cover object-center lg:start-auto lg:w-[70%] lg:object-contain lg:object-[right_center] lg:rtl:object-[left_center]";

/* ظل خفيف ورا النص عشان يتقري على الفيديو */
const textShadow = "[text-shadow:0_2px_14px_rgba(38,42,30,0.55)]";

export default function HomeHero() {
  const { t } = useTranslation();
  const [ready, setReady] = useState(false); // الفيديو بدأ يشتغل فعلًا
  const [failed, setFailed] = useState(false); // الفيديو ما اتحملش

  return (
    <section className="bg-prime-cream pt-[72px]">
      <div
        className="relative isolate flex min-h-[34rem] items-center overflow-hidden
       bg-prime-dark md:min-h-[32rem] lg:min-h-[36rem]"
      >
        {HERO_VIDEO && !failed ? (
          <video
            className={`${videoCls} transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
            src={HERO_VIDEO}
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setReady(true)}
            onError={() => setFailed(true)}
            onLoadedMetadata={(e) => {
              e.currentTarget.currentTime = START_AT;
            }}
            onEnded={(e) => {
              e.currentTarget.currentTime = START_AT;
              e.currentTarget.play();
            }}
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
          className="absolute inset-0 -z-10 bg-gradient-to-t from-prime-dark/70 via-prime-dark/45 to-prime-dark/15 
          md:bg-gradient-to-l md:from-prime-dark/90 md:via-prime-dark/60 md:to-transparent md:ltr:bg-gradient-to-r"
        />
        <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-10">
          <div className="max-w-lg md:max-w-xl">
            <Reveal>
              <span className="mb-6 block h-0.5 w-14 bg-prime-terracotta" />
            </Reveal>
            <Reveal delay={120}>
              <h1
                className={`text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45] ${textShadow}`}
              >
                {t("home.hero.title")}
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p
                className={`mt-5 text-base leading-[2.1] text-white/85 md:text-lg ${textShadow}`}
              >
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
