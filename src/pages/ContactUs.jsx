import { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar/Navbar";
import Reveal from "../components/Reveal/Reveal";
import Footer from "../components/Footer/Footer";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../../firebase";

const CONTACT = {
  phone: "+966 53 536 0150",
  email: "prime@gmail.com",
  whatsapp: "https://wa.me/966535360150",
  instagram:
    "https://www.instagram.com/prime_consultant5?knvt=MTR2eDUwN2VqbzNraA%3D%3D",
};

/* الرسائل بتتحفظ في كوليكشن Messages في Firebase */
const COLLECTION = "Messages";

/* ترتيب الخدمات والمسارات زي صفحة الخدمات وصفحة المسارات (الأسماء من ملفات الترجمة) */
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
const PACKAGE_IDS = ["build", "setup", "recovery", "complete", "pro"];

/* ------------------------------------------------------------------
   Validation (بدون مكتبات). بترجّع مفاتيح الأخطاء، والنص بيتترجم وقت العرض
------------------------------------------------------------------- */
const NAME_RE = /^[a-zA-Z\s\u0600-\u06FF]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/* سعودي: 05xxxxxxxx أو 5xxxxxxxx أو 9665xxxxxxxx أو +9665xxxxxxxx أو 009665xxxxxxxx */
const SAUDI_RE = /^(?:(?:\+|00)?966|0)?5\d{8}$/;
/* دولي (غير السعودي): لازم يبدأ بـ + أو 00، وبعده رقم من 1 لـ 9، وإجمالي الأرقام من 8 لـ 15 */
const INTL_RE = /^(?:\+|00)(?!966)[1-9]\d{7,14}$/;
const GMAIL_RE = /^[a-zA-Z][a-zA-Z0-9._%+-]*@gmail\.(com|net|org)(\.eg)?$/;
// false = يقبل أي إيميل بصيغة صحيحة. true = يقبل Gmail بس
const GMAIL_ONLY = false;

/* لو الحقل فاضي بنقول "مطلوب" بس. ولو فيه كلام غلط بنقول إيه المشكلة بالظبط */
function validate(f) {
  const e = {};

  const name = f.name.trim();
  if (!name) e.name = "contact.errors.nameRequired";
  else if (name.length < 3) e.name = "contact.errors.nameShort";
  else if (name.length > 50) e.name = "contact.errors.nameLong";
  else if (!NAME_RE.test(name)) e.name = "contact.errors.nameChars";

  // الجوال: سعودي بأي صيغة، أو دولي يبدأ بـ + أو 00 ورمز الدولة
  const phone = f.phone.replace(/[\s\-()]/g, "");
  if (!phone) e.phone = "contact.errors.phoneRequired";
  else if (!SAUDI_RE.test(phone) && !INTL_RE.test(phone))
    e.phone = "contact.errors.phoneInvalid";

  // الإيميل مطلوب وبصيغة صحيحة
  const email = f.email.trim().toLowerCase();
  if (!email) e.email = "contact.errors.emailRequired";
  else if (!EMAIL_RE.test(email)) e.email = "contact.errors.emailInvalid";
  else if (GMAIL_ONLY && !GMAIL_RE.test(email))
    e.email = "contact.errors.emailGmail";

  // اسم المشروع اختياري
  if (f.project.trim().length > 80) e.project = "contact.errors.projectLong";

  // الخدمة المطلوبة إجبارية
  if (!f.service) e.service = "contact.errors.serviceRequired";

  const msg = f.message.trim();
  if (!msg) e.message = "contact.errors.messageRequired";
  else if (msg.length < 10) e.message = "contact.errors.messageShort";
  else if (msg.length > 500) e.message = "contact.errors.messageLong";

  return e;
}

/* أيقونات بسيطة */
const Icon = {
  phone: (
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z" />
  ),
  chat: (
    <path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.3 1.1 4.4 2.9 5.9L4 21.5l4.6-2.2c1.1.4 2.2.7 3.4.7 5.5 0 10-3.8 10-8.5S17.5 3 12 3z" />
  ),
  mail: (
    <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.5 7v.1L12 13l7.5-5.9V7L12 12.2z" />
  ),
  pin: (
    <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  ),
  insta: (
    <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5A4.5 4.5 0 1 0 12 16.5 4.5 4.5 0 0 0 12 7.5zm0 2A2.5 2.5 0 1 1 12 14.5 2.5 2.5 0 0 1 12 9.5zM17.3 5.7a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
  ),
};

function InfoRow({ icon, label, children, href }) {
  const body = (
    <>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-prime-terracotta text-white transition-colors group-hover:bg-prime-rust">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
          {Icon[icon]}
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="text-xs font-semibold text-prime-dark/60">
          {label}
        </span>
        <span className="text-base font-bold md:text-lg">{children}</span>
      </span>
    </>
  );
  const cls = "group flex items-center gap-4";
  return href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
      className={cls}
    >
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

const fieldCls =
  "w-full border-0 border-b-2 border-prime-sand bg-white/60 px-4 py-3 text-base text-prime-dark outline-none transition-colors placeholder:text-prime-dark/40 focus:border-prime-terracotta focus:bg-white";

function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm font-bold text-prime-dark"
      >
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="mt-1.5 text-sm font-semibold text-prime-orange"
        >
          {error}
        </p>
      )}
    </div>
  );
}

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  project: "",
  service: "",
  message: "",
};

export default function ContactUs() {
  const { t, i18n } = useTranslation();
  // خانات الموبايل والإيميل بتتكتب LTR، بس محاذاتها مع اتجاه الصفحة
  const alignCls = i18n.dir() === "rtl" ? "text-right" : "text-left";

  // الخدمات + المسارات + "غير ذلك". القيمة المحفوظة دايمًا بالعربي
  const names = (options) => ({
    services: SERVICE_IDS.map((id) => t(`services.items.${id}.title`, options)),
    packages: PACKAGE_IDS.map((id) => t(`packages.items.${id}.name`, options)),
    other: t("contact.form.other", options),
  });
  const view = names();
  const viewAr = names({ lng: "ar" });

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({}); // { field: مفتاح ترجمة }
  const [honey, setHoney] = useState(""); // فخ للبوتات
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // نشيل خطأ الحقل أول ما المستخدم يبدأ يعدّل
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    if (status !== "sending") setStatus("idle");
  };

  const inputCls = (key, extra = "") =>
    `${fieldCls} ${extra} ${errors[key] ? "!border-prime-orange" : ""}`;
  const aria = (key) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const err = (key) => (errors[key] ? t(errors[key]) : null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (honey) return; // بوت

    const found = validate(form);
    if (Object.keys(found).length) {
      setErrors(found);
      setStatus("idle");
      const first = [
        "name",
        "phone",
        "email",
        "project",
        "service",
        "message",
      ].find((k) => found[k]);
      document.getElementById(first)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");

    try {
      await addDoc(collection(db, COLLECTION), {
        fullName: form.name.trim(),
        phone: form.phone.replace(/[\s\-()]/g, ""),
        email: form.email.trim().toLowerCase(),
        project: form.project.trim(),
        service: form.service,
        message: form.message.trim(),
        lang: i18n.language,
        createdAt: new Date().toISOString(),
      });
      setForm(EMPTY);
      setStatus("success");
    } catch (error) {
      console.error("Failed to send message:", error);
      setStatus("error");
    }
  };

  return (
    <>
      <Navbar />
      <section className="overflow-hidden bg-prime-cream pt-[72px] font-arabic text-prime-dark ltr:font-latin">
        {/* ============ الهيدر ============ */}
        {/* pt-[72px] فوق = مساحة الـ Navbar عشان يفضل ظاهر فوق خلفية كريمي */}
        <div className="relative isolate overflow-hidden bg-prime-dark pb-28 pt-16 lg:pb-40 lg:pt-24">
          {/* دوائر ديكور */}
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
          {/* شبكة نقاط */}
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
            CONTACT
          </span>

          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <Reveal>
              <span className="font-latin inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-prime-orange">
                <span className="h-px w-10 bg-prime-orange" />
                {t("contact.hero.eyebrow")}
              </span>
            </Reveal>
            <Reveal delay={150}>
              <h2 className="mt-5 max-w-3xl text-3xl font-extrabold leading-[1.5] text-white md:text-5xl md:leading-[1.45]">
                {t("contact.hero.title")}{" "}
                <span className="text-prime-terracotta">
                  {t("contact.hero.highlight")}
                </span>
              </h2>
            </Reveal>
            <Reveal delay={300}>
              <p className="mt-5 max-w-xl text-base leading-[2.1] text-white/80 md:text-lg">
                {t("contact.hero.text")}
              </p>
            </Reveal>
          </div>

          {/* حافة منحنية */}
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

        {/* ============ البيانات + الفورم ============ */}
        {/* أول عنصر بيبقى في بداية السطر، وعلى الموبايل فوق الفورم */}
        <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-6 lg:grid-cols-[1fr_1.4fr] lg:gap-14 lg:px-10 lg:pb-24 lg:pt-10">
          {/* البيانات */}
          <div className="flex flex-col justify-center gap-8 lg:gap-10">
            <Reveal direction="start">
              <InfoRow
                icon="phone"
                label={t("contact.info.call")}
                href={`tel:${CONTACT.phone}`}
              >
                <span dir="ltr" className="font-latin">
                  {CONTACT.phone}
                </span>
              </InfoRow>
            </Reveal>
            <Reveal direction="start" delay={120}>
              <InfoRow
                icon="chat"
                label={t("contact.info.whatsapp")}
                href={CONTACT.whatsapp}
              >
                {t("contact.info.whatsappValue")}
              </InfoRow>
            </Reveal>
            <Reveal direction="start" delay={240}>
              <InfoRow
                icon="mail"
                label={t("contact.info.email")}
                href={`mailto:${CONTACT.email}`}
              >
                <span dir="ltr" className="font-latin">
                  {CONTACT.email}
                </span>
              </InfoRow>
            </Reveal>
            <Reveal direction="start" delay={360}>
              <InfoRow icon="pin" label={t("contact.info.address")}>
                {t("contact.info.addressValue")}
              </InfoRow>
            </Reveal>
            <Reveal direction="start" delay={480}>
              <InfoRow
                icon="insta"
                label={t("contact.info.follow")}
                href={CONTACT.instagram}
              >
                <span dir="ltr" className="font-latin">
                  Instagram
                </span>
              </InfoRow>
            </Reveal>
          </div>

          {/* الفورم */}
          <Reveal direction="end" delay={150}>
            <form
              onSubmit={onSubmit}
              noValidate
              className="rounded-3xl bg-white/50 p-6 shadow-xl backdrop-blur-sm md:p-10"
            >
              {/* حقل مخفي للبوتات */}
              <input
                type="text"
                name="company_website"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label={t("contact.form.name")}
                  htmlFor="name"
                  error={err("name")}
                >
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={onChange}
                    placeholder={t("contact.form.namePlaceholder")}
                    className={inputCls("name")}
                    {...aria("name")}
                  />
                </Field>

                <Field
                  label={t("contact.form.phone")}
                  htmlFor="phone"
                  error={err("phone")}
                >
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={form.phone}
                    onChange={onChange}
                    placeholder="05xxxxxxxx"
                    className={inputCls("phone", alignCls)}
                    {...aria("phone")}
                  />
                </Field>

                <Field
                  label={t("contact.form.email")}
                  htmlFor="email"
                  error={err("email")}
                >
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    dir="ltr"
                    value={form.email}
                    onChange={onChange}
                    placeholder="name@email.com"
                    className={inputCls("email", alignCls)}
                    {...aria("email")}
                  />
                </Field>

                <Field
                  label={t("contact.form.project")}
                  htmlFor="project"
                  error={err("project")}
                >
                  <input
                    id="project"
                    name="project"
                    type="text"
                    autoComplete="organization"
                    value={form.project}
                    onChange={onChange}
                    placeholder={t("contact.form.projectPlaceholder")}
                    className={inputCls("project")}
                    {...aria("project")}
                  />
                </Field>
              </div>

              <div className="mt-5">
                <Field
                  label={t("contact.form.service")}
                  htmlFor="service"
                  error={err("service")}
                >
                  <select
                    id="service"
                    name="service"
                    value={form.service}
                    onChange={onChange}
                    className={inputCls("service")}
                    {...aria("service")}
                  >
                    <option value="">{t("contact.form.choose")}</option>
                    <optgroup label={t("contact.form.groupServices")}>
                      {view.services.map((s, i) => (
                        <option
                          key={viewAr.services[i]}
                          value={viewAr.services[i]}
                        >
                          {s}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={t("contact.form.groupPackages")}>
                      {view.packages.map((s, i) => (
                        <option
                          key={viewAr.packages[i]}
                          value={viewAr.packages[i]}
                        >
                          {s}
                        </option>
                      ))}
                    </optgroup>
                    <option value={viewAr.other}>{view.other}</option>
                  </select>
                </Field>
              </div>

              <div className="mt-5">
                <Field
                  label={t("contact.form.message")}
                  htmlFor="message"
                  error={err("message")}
                >
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={onChange}
                    placeholder={t("contact.form.messagePlaceholder")}
                    className={inputCls("message", "resize-none")}
                    {...aria("message")}
                  />
                </Field>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-7 w-full bg-prime-terracotta px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-prime-rust hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
              >
                {status === "sending"
                  ? t("contact.form.sending")
                  : t("contact.form.submit")}
              </button>

              {status === "success" && (
                <p
                  role="status"
                  className="mt-4 text-sm font-semibold text-green-700"
                >
                  {t("contact.form.success")}
                </p>
              )}
              {status === "error" && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-semibold text-prime-orange"
                >
                  {t("contact.form.error")}
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </section>
      <Footer />
    </>
  );
}
