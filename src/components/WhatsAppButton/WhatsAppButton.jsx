import { useTranslation } from "react-i18next";
import { FaWhatsapp } from "react-icons/fa";

export default function WhatsAppButton() {
  const { t } = useTranslation();

  return (
    <a
      href="https://wa.me/966535360150"
      target="_blank"
      rel="noreferrer"
      aria-label={t("contact.info.whatsappValue")}
      className="fixed bottom-4 end-3 z-40 flex h-12 w-12 items-center justify-center rounded-full
       bg-prime-terracotta text-white shadow-lg transition-transform duration-300 hover:scale-110 
       md:bottom-5 md:end-5 md:h-14 md:w-14"
    >
      <FaWhatsapp className="h-7 w-7 md:h-8 md:w-8" aria-hidden="true" />
    </a>
  );
}
