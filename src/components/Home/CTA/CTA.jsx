import { useTranslation } from "react-i18next";
import { FaWhatsapp } from "react-icons/fa";
import Reveal from "../../Reveal/Reveal";
import { CONTACT } from "../../../data/contact";

export default function CTA() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-6xl px-6 pb-16 lg:px-10 lg:pb-24">
      <Reveal direction="scale">
        <div className="relative isolate overflow-hidden rounded-3xl bg-prime-dark px-6 py-12 text-center text-white shadow-xl md:px-16 md:py-16">
          <div
            aria-hidden="true"
            className="absolute -end-16 -top-16 -z-10 h-56 w-56 rounded-full border-[22px] border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -start-10 -z-10 h-60 w-60 rounded-full bg-prime-terracotta/30 blur-3xl"
          />

          <h2 className="text-2xl font-extrabold leading-[1.6] md:text-4xl">
            {t("home.cta.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-[2.1] text-white/85 md:text-base">
            {t("home.cta.text")}
          </p>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center justify-center gap-3 rounded-lg bg-prime-terracotta px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg"
          >
            <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
            {t("home.cta.button")}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
