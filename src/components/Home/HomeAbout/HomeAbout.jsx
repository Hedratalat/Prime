import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../Reveal/Reveal";
import Photo from "../Photo";

const ABOUT_IMAGE = "/public/05_About_PRIME.png";

export default function HomeAbout() {
  const { t } = useTranslation();

  return (
    <section className="bg-white/40">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:px-10 lg:py-20">
        <Reveal direction="start">
          <div className="lg:border-e lg:border-prime-terracotta/30 lg:pe-12">
            <span className="font-latin mb-4 block text-xs font-semibold uppercase tracking-[0.35em] text-prime-terracotta">
              {t("home.about.eyebrow")}
            </span>
            <h2 className="text-2xl font-extrabold text-prime-dark md:text-4xl">
              {t("home.about.title")}
            </h2>
            <p className="mt-5 text-base leading-[2.1] text-prime-dark/85 md:text-lg">
              {t("home.about.text")}
            </p>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-base font-bold text-prime-orange transition-colors hover:text-prime-rust"
            >
              {t("home.about.link")}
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
          </div>
        </Reveal>

        <Reveal direction="end" delay={150}>
          <div className="overflow-hidden rounded-3xl bg-prime-sand shadow-xl">
            <Photo
              src={ABOUT_IMAGE}
              alt=""
              className="h-64 w-full md:h-80 lg:h-[22rem]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
