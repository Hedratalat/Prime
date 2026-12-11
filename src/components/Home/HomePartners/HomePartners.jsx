import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Reveal from "../../Reveal/Reveal";

//    مثال: ["/partners/silw.png", "", "/partners/biso.png", ...] والفاضي بيظهر اسمه */
const PARTNER_LOGOS = [];

export default function HomePartners() {
  const { t } = useTranslation();
  const names = t("about.partners.items", { returnObjects: true });

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <Reveal>
        <div className="flex items-center gap-6">
          <span className="h-px flex-1 bg-prime-terracotta/40" />
          <h2 className="text-center text-2xl font-extrabold text-prime-dark md:text-4xl">
            {t("home.partners.title")}
          </h2>
          <span className="h-px flex-1 bg-prime-terracotta/40" />
        </div>
      </Reveal>

      <Reveal delay={150}>
        <Link
          to="/partners"
          aria-label={t("nav.partners")}
          className="group mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
        >
          {names.map((name, i) =>
            PARTNER_LOGOS[i] ? (
              <img
                key={name}
                src={PARTNER_LOGOS[i]}
                alt={name}
                loading="lazy"
                className="h-10 w-auto max-w-[9rem] object-contain opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0 md:h-12"
              />
            ) : (
              <span
                key={name}
                dir="auto"
                className="whitespace-nowrap text-base font-extrabold tracking-wide text-prime-dark/70 transition-colors group-hover:text-prime-dark md:text-lg"
              >
                {name}
              </span>
            ),
          )}
        </Link>
      </Reveal>
    </section>
  );
}
