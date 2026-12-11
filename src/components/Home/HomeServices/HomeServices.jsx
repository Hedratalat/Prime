import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../Reveal/Reveal";
import Photo from "../Photo";

const CARDS = [
  { id: "setup", to: "/services", image: "/public/02_Restaurant_Setup.png" },
  {
    id: "development",
    to: "/services",
    image: "/public/03_Restaurant_Development.png",
  },
  {
    id: "hospitality",
    to: "/services",
    image: "/public/04_Hospitality_Services.png",
  },
];

const ICONS = {
  setup: (
    <>
      <path d="M4 9l1-5h14l1 5" />
      <path d="M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 6 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5 12v8h14v-8" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  development: (
    <>
      <path d="M4 20h16" />
      <path d="M6 20v-5M11 20v-9M16 20v-6" />
      <path d="M5 9l5-4 4 3 5-4" />
    </>
  ),
  hospitality: (
    <>
      <path d="M4 17a8 8 0 0 1 16 0" />
      <path d="M3 17h18" />
      <path d="M5 20h14" />
      <path d="M12 9V7" />
      <circle cx="12" cy="6" r="1" />
    </>
  ),
};

export default function HomeServices() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <Reveal>
        <div className="flex items-center gap-6">
          <span className="h-px flex-1 bg-prime-terracotta/40" />
          <h2 className="text-center text-2xl font-extrabold text-prime-dark md:text-4xl">
            {t("home.services.title")}
          </h2>
          <span className="h-px flex-1 bg-prime-terracotta/40" />
        </div>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {CARDS.map((c, i) => (
          <Reveal key={c.id} delay={i * 120} className="h-full">
            <Link
              to={c.to}
              className="group relative flex h-full flex-col rounded-3xl bg-white/70 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="h-48 overflow-hidden rounded-t-3xl bg-prime-sand md:h-52">
                <Photo
                  src={c.image}
                  alt=""
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <span className="absolute start-6 top-[10.5rem] flex h-14 w-14 items-center justify-center rounded-2xl bg-prime-cream text-prime-terracotta shadow-md md:top-[11.5rem]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 fill-none stroke-current"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {ICONS[c.id]}
                </svg>
              </span>

              <div className="flex-1 px-6 pb-8 pe-20 pt-10">
                <h3 className="text-xl font-extrabold text-prime-dark">
                  {t(`home.services.items.${c.id}.title`)}
                </h3>
                <p className="mt-3 text-sm leading-[2] text-prime-dark/80">
                  {t(`home.services.items.${c.id}.text`)}
                </p>
              </div>

              <span className="absolute bottom-6 end-6 flex h-10 w-10 items-center justify-center rounded-full bg-prime-terracotta text-white transition-colors group-hover:bg-prime-rust">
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
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
