import { createContext, useContext, useEffect, useState } from "react";

const dict = {
  en: {
    home: "Home", about: "About Us", categories: "Categories", contact: "Contact",
    heroSlides: [
      { a: "A Smarter Way to Shop,", b: "A Better Way to Live.", p: "Discover a wide range of products designed to make your everyday shopping easier, more convenient, and reliable." },
      { a: "Trading Easier,", b: "Choosing Wider.", p: "Electronics, home appliances, health, decorative items and more — all in one trusted place." },
      { a: "A New Chapter", b: "Begins 12.12.2026", p: "FAQiRi returns with a fresh focus on online shopping. Stay tuned for our relaunch!" },
    ],
    explore: "Explore Products", aboutBtn: "About FAQiRi",
    ourCategories: "Our Categories",
    cats: ["Electronics & Appliances", "Medical & Sports Care", "Decorative Products", "Beauty & Hygiene", "Home & Miscellaneous"],
    aboutTitle: "About FAQiRi",
    aboutText: "FAQiRi is a growing commercial brand with a vision to make shopping easier and more accessible through a diverse range of products and online services. Born as an idea in 2022, we keep learning and growing with our customers.",
    learnMore: "Learn More",
    timeline: [
      ["2022", "The idea of FAQiRi was born to serve people and grow the market."],
      ["2023", "First sales through the “Paytakht Market” social page, with Samaruddin."],
      ["29 Nov 2024", "FAQiRi launched its own identity, expanding into home appliances with Mr. Siddiqi in Kabul."],
      ["2025", "Sales & recruitment office opened in Majidi Market, Mazar-i-Sharif, with a team of 50."],
      ["12 Dec 2026", "A new chapter focused on online commerce."],
    ],
    mission: "Our Mission", missionText: "Easier access to diverse products, a better shopping experience and responsible, trustworthy service.",
    vision: "Our Vision", visionText: "A trusted, accessible platform for online shopping, contributing to the growth of digital commerce in the country.",
    why: "Why Choose Us?",
    whyItems: ["Trusted & Reliable", "Fast & Easy Shopping", "Dedicated Support", "Best Quality"],
    newChapter: "A New Chapter Begins", relaunchDate: "12 December 2026", stayTuned: "Stay Tuned for Our Relaunch!",
    days: "Days", hours: "Hours", minutes: "Min", seconds: "Sec",
    contactTitle1: "Contact", contactTitle2: "Us", hear: "We'd love to hear from you!",
    contactLead: "Have a question, feedback, or need assistance? Our team is here to help you.",
    getInTouch: "Get in Touch", phone: "Our Phone", email: "Our Email", emailValue: "qaisfaqiry692@gmail.com", emailContact: "Use the contact form to reach our team.", address: "Our Address", location: "Mazar-e Sharif, Afghanistan",
    followUs: "Follow Us", sendMessage: "Send a Message",
    fName: "Your Name", fEmail: "Your Email", fSubject: "Subject", fMessage: "Your Message...", send: "Send Message",
    sent: "Thank you! Your message has been received.",
    contactSending: "Sending…", contactRetrying: "Retrying…", contactOffline: "You appear to be offline. Your message is still here; reconnect and try again.", contactFailed: "We couldn't send your message right now.", contactInvalid: "Please check your details and try again.", contactTryAgain: "Your entries are preserved. You can try again.",
    errName: "Please enter your name", errEmail: "Please enter a valid email", errSubject: "Please enter a subject", errMessage: "Please write a message (at least 10 characters)",
    office: "Our Office Location",
    slogan: "Trading Easier, Choosing Wider, Experiencing Better.",
    quickLinks: "Quick Links", contactUs: "Contact Us", rights: "© 2026 FAQiRi. All rights reserved.", tagline: "A Smarter Way to Shop",
  },
  fa: {
    home: "خانه", about: "درباره ما", categories: "دسته‌بندی‌ها", contact: "تماس",
    heroSlides: [
      { a: "راهی هوشمندانه‌تر برای خرید،", b: "راهی بهتر برای زندگی.", p: "فقیری؛ با نگاهی نو به تجارت، برای خریدی آسان‌تر و مطمئن‌تر." },
      { a: "تجارت آسان‌تر،", b: "انتخاب گسترده‌تر.", p: "محصولات الکترونیکی، لوازم خانگی، بهداشتی، زینتی و سایر کالاهای مورد نیاز شما." },
      { a: "آغاز فصل تازه", b: "۱۲ دسمبر ۲۰۲۶", p: "فقیری با رویکردی تازه و تمرکز بر تجارت آنلاین بازمی‌گردد. منتظر باشید 💚" },
    ],
    explore: "مشاهده محصولات", aboutBtn: "درباره فقیری",
    ourCategories: "دسته‌بندی‌های ما",
    cats: ["الکترونیک و لوازم برقی", "مراقبت طبی و ورزشی", "وسایل تزئینی", "زیبایی و بهداشت", "خانه و متفرقه"],
    aboutTitle: "درباره فقیری",
    aboutText: "فقیری (FAQiRi) یک برند تجارتی در حوزه عرضه و فروش محصولات متنوع است که فعالیت خود را در سال ۲۰۲۲ با شکل‌گیری یک ایده تجارتی و با هدف خدمت‌رسانی به مردم و توسعه بازار فروش آغاز کرد.",
    learnMore: "بیشتر بدانید",
    timeline: [
      ["۲۰۲۲", "شکل‌گیری ایده تجارتی فقیری با هدف خدمت‌رسانی به مردم."],
      ["۲۰۲۳", "آغاز فروش از طریق صفحه «پایتخت مارکیت» با همکاری سمرالدین."],
      ["۲۹ نوامبر ۲۰۲۴", "معرفی رسمی هویت مستقل فقیری و گسترش در بخش لوازم خانگی با همکاری آقای صدیقی."],
      ["۲۰۲۵", "افتتاح دفتر فروشات و کاریابی در مجیدی مارکیت مزارشریف با ۵۰ کارمند."],
      ["۱۲ دسمبر ۲۰۲۶", "آغاز فصل تازه با تمرکز بر تجارت آنلاین."],
    ],
    mission: "مأموریت ما", missionText: "فراهم‌سازی دسترسی آسان‌تر به محصولات متنوع، بهبود تجربه خرید مشتریان و ارائه خدمات مسئولانه و قابل اعتماد.",
    vision: "چشم‌انداز ما", visionText: "توسعه یک بستر معتبر و قابل دسترس برای خرید آنلاین و سهم‌گیری در گسترش تجارت دیجیتال در کشور.",
    why: "چرا فقیری؟",
    whyItems: ["معتبر و قابل اعتماد", "خرید سریع و آسان", "پشتیبانی متعهد", "بهترین کیفیت"],
    newChapter: "آغاز فصل تازه", relaunchDate: "۱۲ دسمبر ۲۰۲۶", stayTuned: "منتظر باشید 💚",
    days: "روز", hours: "ساعت", minutes: "دقیقه", seconds: "ثانیه",
    contactTitle1: "تماس", contactTitle2: "با ما", hear: "خوشحال می‌شویم از شما بشنویم!",
    contactLead: "سوال، پیشنهاد یا نیاز به کمک دارید؟ تیم ما آماده کمک به شماست.",
    getInTouch: "در تماس باشید", phone: "شماره تماس", email: "ایمیل", emailValue: "qaisfaqiry692@gmail.com", emailContact: "برای تماس با تیم ما از فورم استفاده کنید.", address: "آدرس", location: "مزار شریف، افغانستان",
    followUs: "ما را دنبال کنید", sendMessage: "ارسال پیام",
    fName: "نام شما", fEmail: "ایمیل شما", fSubject: "موضوع", fMessage: "پیام شما...", send: "ارسال پیام",
    sent: "سپاس! پیام شما دریافت شد.",
    contactSending: "در حال ارسال…", contactRetrying: "تلاش دوباره…", contactOffline: "به نظر می‌رسد اینترنت وصل نیست. پیام شما همین‌جا مانده؛ پس از وصل‌شدن دوباره تلاش کنید.", contactFailed: "در حال حاضر ارسال پیام انجام نشد.", contactInvalid: "لطفاً اطلاعات را بررسی کرده و دوباره تلاش کنید.", contactTryAgain: "اطلاعات شما حفظ شده است؛ می‌توانید دوباره تلاش کنید.",
    errName: "لطفاً نام خود را وارد کنید", errEmail: "لطفاً ایمیل معتبر وارد کنید", errSubject: "لطفاً موضوع را وارد کنید", errMessage: "لطفاً پیام بنویسید (حداقل ۱۰ حرف)",
    office: "موقعیت دفتر ما",
    slogan: "تجارت آسان‌تر، انتخاب گسترده‌تر، تجربه بهتر.",
    quickLinks: "لینک‌های سریع", contactUs: "تماس با ما", rights: "© ۲۰۲۶ فقیری. تمامی حقوق محفوظ است.", tagline: "راهی هوشمندانه‌تر برای خرید",
  },
};

const SiteCtx = createContext(null);

function savedLang() {
  try {
    const value = localStorage.getItem("faqiri-lang");
    return value === "fa" || value === "en" ? value : "en";
  } catch {
    return "en";
  }
}

function savedTheme() {
  try {
    return localStorage.getItem("faqiri-theme") === "dark";
  } catch {
    return false;
  }
}

export function SiteProvider({ children }) {
  const [lang, setLang] = useState(savedLang);
  const [dark, setDark] = useState(savedTheme);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    try {
      localStorage.setItem("faqiri-lang", lang);
    } catch {
      // The active language still works when storage is unavailable.
    }
  }, [lang]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    try {
      localStorage.setItem("faqiri-theme", dark ? "dark" : "light");
    } catch {
      // The active theme still works when storage is unavailable.
    }
  }, [dark]);

  return (
    <SiteCtx.Provider value={{ lang, t: dict[lang], setLang, dark, toggleDark: () => setDark((d) => !d) }}>
      {children}
    </SiteCtx.Provider>
  );
}

export function useSite() {
  const c = useContext(SiteCtx);
  if (!c) throw new Error("useSite must be used inside SiteProvider");
  return c;
}
