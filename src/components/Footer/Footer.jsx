import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { CONTACT, SOCIALS } from "../../data/contact";

const SOCIAL_ICONS = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  tiktok: FaTiktok,
};

const LINKS = [
  { key: "footer.home", to: "/" },
  { key: "nav.about", to: "/about" },
  { key: "nav.services", to: "/services" },
  { key: "nav.packages", to: "/packages" },
  { key: "nav.partners", to: "/partners" },
];

// نفس طاقية الشيف اللي في الـ Navbar (نسخة للفوتر عشان ما نلمسش الـ Navbar)
function ChefHat({ className = "" }) {
  return (
    <svg
      viewBox="190 150 860 700"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="66"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M722 248 C680 270 650 297 610 297 C560 297 530 265 480 235 C440 210 400 200 355 200 C300 200 235 245 235 320 C235 400 300 450 360 480 C400 500 425 505 432 525 C430 570 420 620 420 690 C420 760 480 785 610 795 C700 795 760 780 790 750 C825 720 822 690 815 650 L800 575 C795 540 795 520 792 500 C790 450 785 400 800 345 C820 270 870 240 910 240 C975 240 1010 285 1005 335 C995 400 930 470 850 510 C830 518 815 525 805 535" />
      <path d="M552 550 H800" />
    </svg>
  );
}

const headCls = "mb-4 text-[17px] font-extrabold text-prime-dark";
const linkCls = "transition-colors hover:text-prime-orange";

export default function Footer() {
  const { t } = useTranslation();
  const channels = SOCIALS;
  return (
    <footer className="border-t-4 border-prime-terracotta/90 bg-prime-cream text-prime-dark">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        {/* الشعار */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-3"
            aria-label="Prime"
          >
            <ChefHat className="h-12 w-14 text-prime-orange" />
            <span className="flex flex-col leading-none" dir="ltr">
              <span className="font-latin text-3xl font-semibold tracking-tight">
                Prime
              </span>
              <span className="mt-1.5 whitespace-nowrap font-latin text-[8px] uppercase tracking-[0.3em] text-prime-orange">
                Consultant &amp; Operations
              </span>
            </span>
          </Link>
        </div>

        {/* روابط سريعة */}
        <nav aria-label={t("footer.quick")}>
          <h3 className={headCls}>{t("footer.quick")}</h3>
          <ul className="space-y-2.5 text-base text-prime-dark/80">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* التواصل */}
        <div>
          <h3 className={headCls}>{t("nav.contact")}</h3>
          <ul className="space-y-2.5 text-base text-prime-dark/80">
            <li className="flex gap-2">
              <span>{t("footer.call")}:</span>
              <a dir="ltr" href={CONTACT.phoneHref} className={linkCls}>
                {CONTACT.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <span>{t("footer.whatsapp")}:</span>
              <a
                dir="ltr"
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noreferrer"
                className={linkCls}
              >
                {CONTACT.phone}
              </a>
            </li>
            <li className="flex flex-wrap gap-x-2">
              <span>{t("footer.email")}:</span>
              <a dir="ltr" href={`mailto:${CONTACT.email}`} className={linkCls}>
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        {/* قنوات التواصل: واتساب + أي سوشيال معتمد */}
        <div>
          <h3 className={headCls}>{t("footer.social")}</h3>
          <ul className="flex flex-wrap items-center gap-3">
            {channels.map((c) => {
              const Icon = SOCIAL_ICONS[c.type];
              return (
                <li key={c.type}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={c.type}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-prime-dark/20 transition-colors hover:border-prime-terracotta hover:bg-prime-terracotta hover:text-white"
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-prime-sand">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-sm text-prime-dark/70 sm:flex-row lg:px-10">
          <p>
            © {new Date().getFullYear()} PRIME. {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
