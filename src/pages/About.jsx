import React from "react";
import { Link } from "react-router-dom";
import { useSite } from "../site/SiteContext.jsx";

const ArrowIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

function SectionLabel({ children, light = false }) {
  return (
    <div
      className={`flex items-center gap-3 text-xs font-bold tracking-[0.18em] uppercase ${
        light ? "text-[#E5B17E]" : "text-[#B86D37]"
      }`}
    >
      <span className={`w-8 h-px ${light ? "bg-[#E5B17E]" : "bg-[#B86D37]"}`} />
      {children}
    </div>
  );
}

function About() {
  const { lang } = useSite();
  const isFa = lang === "fa";

  const content = {
    fa: {
      about: "درباره FAQiRi",
      heroTitle: "فراتر از خرید و فروش",
      heroHighlight: "فرصتی برای رشد و ارتباط.",
      heroDescription:
        "ما باور داریم تجارت باید برای همه آسان‌تر، در دسترس‌تر و پربازده‌تر باشد. FAQiRi با همین باور شکل گرفت؛ برای پیوند دادن خریداران و فروشندگان و گسترش فرصت‌های تجارت آنلاین در افغانستان.",
      storyButton: "داستان ما",
      shopButton: "مشاهده بازار",
      philosophy: "دیدگاه ما",
      philosophyLine1: "تجارت آسان‌تر،",
      philosophyLine2: "فرصت‌های بیشتر.",
      journey: "مسیر ما",
      journeyYears: "تجربه، یادگیری و تحول",

      storyLabel: "داستان ما",
      storyTitle1: "داستانی از",
      storyHighlight: "یک ایده",
      storyTitle2: "تا یک چشم‌انداز بزرگ‌تر.",
      storyIntro:
        "مسیر FAQiRi تنها یک داستان تجارتی نیست؛ روایتی از تجربه، یادگیری و تلاش برای ساختن راهی بهتر در دنیای تجارت است.",

      storyParagraphs: [
        <>
          FAQiRi با یک باور شکل گرفت: تجارت باید برای همه آسان‌تر، در دسترس‌تر و
          پربازده‌تر باشد. این مجموعه به ابتکار و بنیان‌گذاری{" "}
          <strong className="text-[#17352B]">قیس فقیرزاده</strong> در سال ۲۰۲۲
          پایه‌گذاری شد؛ با ایده‌ای برای ایجاد فرصت‌های بیشتر، آسان‌سازی خرید و
          فروش و فراهم‌کردن راه‌های بهتر برای ارتباط میان خریداران و فروشندگان.
        </>,
        <>
          در سال ۲۰۲۳، این ایده با همکاری سمرالدین وارد مرحله عملی شد و فعالیت
          خود را از طریق صفحه «پایتخت مارکیت» با عرضه محصولات مختلف آغاز کرد. پس
          از کسب تجربه، در تاریخ ۲۹ نوامبر ۲۰۲۴ برند FAQiRi به‌صورت رسمی در
          شبکه‌های اجتماعی معرفی شد. در ادامه، با همکاری آقای صدیقی، فعالیت در
          زمینه عرضه محصولات خانگی و کالاهای متنوع گسترش یافت.
        </>,
        <>
          در سال ۲۰۲۵، با همکاری صفی‌الله از ولایت کندز، فعالیت حضوری در مجیدی
          مارکیت شهر مزارشریف گسترش یافت. در این مرحله، یک دفتر تجارتی با تیمی
          حدود ۵۰ نفر ایجاد شد؛ اما به دلیل محدودیت بودجه و کمبود تجربه در
          مدیریت و توسعه یک ساختار بزرگ، فعالیت دفتر پس از دو ماه متوقف گردید.
          این تجربه درس‌های ارزشمندی درباره برنامه‌ریزی، مدیریت منابع و اهمیت
          زیرساخت‌های پایدار برای ما به همراه داشت.
        </>,
        <>
          اکنون در دسامبر ۲۰۲۶، FAQiRi با تکیه بر تجربه‌های گذشته و دیدگاهی
          تازه، فصل جدیدی از فعالیت خود را آغاز می‌کند؛ این بار با تمرکز بر
          ایجاد یک بستر آنلاین برای ارتباط آسان‌تر میان خریداران و فروشندگان.
        </>,
      ],

      ctaLabel: "آینده تجارت",
      ctaTitle: "آینده تجارت را",
      ctaHighlight: "با هم می‌سازیم.",
      ctaDescription:
        "ما فقط به فروش امروز فکر نمی‌کنیم؛ برای گسترش تجارت آنلاین و ایجاد فرصت‌های بیشتر در افغانستان تلاش می‌کنیم.",
      ctaButton: "ورود به بازار FAQiRi",
      slogan: "تجارت آسان‌تر، فرصت‌های بیشتر با FAQiRi.",
    },

    en: {
      about: "ABOUT FAQiRi",
      heroTitle: "More Than Buying and Selling",
      heroHighlight: "An Opportunity to Grow and Connect.",
      heroDescription:
        "We believe commerce should be easier, more accessible, and more rewarding for everyone. FAQiRi was built on this belief: connecting buyers and sellers while expanding opportunities for online commerce in Afghanistan.",
      storyButton: "Our Story",
      shopButton: "Explore Marketplace",
      philosophy: "OUR PHILOSOPHY",
      philosophyLine1: "Easier Commerce,",
      philosophyLine2: "More Opportunities.",
      journey: "OUR JOURNEY",
      journeyYears: "Experience, Learning & Transformation",

      storyLabel: "OUR STORY",
      storyTitle1: "A Story of",
      storyHighlight: "One Idea",
      storyTitle2: "Growing Into a Bigger Vision.",
      storyIntro:
        "FAQiRi is more than a business story. It is a journey of experience, learning, and continuous effort to create a better path for commerce.",

      storyParagraphs: [
        <>
          FAQiRi began with a simple belief: commerce should be easier, more
          accessible, and more rewarding for everyone. The initiative was
          founded by <strong className="text-[#17352B]">Qais Faqiry</strong> in
          2022, with the idea of creating more opportunities, simplifying buying
          and selling, and building better connections between buyers and
          sellers.
        </>,
        <>
          In 2023, the idea moved into practice through collaboration with
          Samaruddin, starting with the "Paytakht Market" social media page and
          the sale of various products. After gaining practical experience, the
          FAQiRi brand was officially introduced on social media on November 29,
          2024. Later, cooperation with Mr. Siddiqi helped expand the range of
          household products and other goods.
        </>,
        <>
          In 2025, in collaboration with Safiullah from Kunduz, our in-person
          activities expanded at Majidi Market in Mazar-e-Sharif. A business
          office was established with a team of around 50 people. However, due
          to budget limitations and limited experience in managing and
          developing a larger business structure, office operations stopped
          after two months. This experience taught us valuable lessons about
          planning, resource management, and the importance of sustainable
          infrastructure.
        </>,
        <>
          Now, in December 2026, FAQiRi is beginning a new chapter, building on
          past experience with a broader vision: creating an online marketplace
          that makes connections between buyers and sellers easier and more
          accessible.
        </>,
      ],

      ctaLabel: "THE FUTURE OF COMMERCE",
      ctaTitle: "Building the Future of Commerce",
      ctaHighlight: "Together.",
      ctaDescription:
        "We are not focused only on today's sales. We are working to expand online commerce and create more opportunities across Afghanistan.",
      ctaButton: "Explore FAQiRi Marketplace",
      slogan: "FAQiRi — Easier Commerce, More Opportunities.",
    },
  };

  const t = content[lang] || content.en;

  return (
    <main
      dir={isFa ? "rtl" : "ltr"}
      lang={lang}
      className="faqiri-about overflow-hidden bg-[#F8F7F2] text-[#17352B]"
    >
      {/* HERO */}
      <section className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-14 sm:px-8 md:pb-28 md:pt-24 lg:px-16">
        <div
          className={`pointer-events-none absolute top-12 h-72 w-72 rounded-full bg-[#D98243]/[0.07] blur-3xl ${
            isFa ? "left-0" : "right-0"
          }`}
        />

        <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div
            className={`${isFa ? "order-2 lg:order-1 text-right" : "order-1 lg:order-1 text-left"}`}
          >
            <SectionLabel>{t.about}</SectionLabel>

            <h1
              className={`mt-7 ${
                isFa
                  ? "max-w-[17ch] text-balance text-[2.05rem] font-bold leading-[1.32] tracking-tight sm:text-[2.65rem] lg:text-[3rem] xl:text-[3.1rem]"
                  : "max-w-[13ch] text-[2.35rem] font-extrabold leading-[1.14] tracking-[-0.045em] sm:text-[3rem] lg:text-[3.35rem] xl:text-[3.65rem]"
              }`}
            >
              {t.heroTitle}
              <span className="block text-[#B86D37]">{t.heroHighlight}</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#64766D] md:text-[1.0625rem]">
              {t.heroDescription}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#our-story"
                className="inline-flex items-center gap-3 rounded-full bg-[#176B50] px-7 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#12503B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B50]"
              >
                {t.storyButton}
                <ArrowIcon
                  className={`h-5 w-5 ${isFa ? "rotate-0" : "rotate-0"}`}
                />
              </a>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 rounded-full border border-[#176B50]/25 px-7 py-4 font-semibold text-[#176B50] transition-all duration-300 hover:-translate-y-1 hover:border-[#176B50]"
              >
                {t.shopButton}
                <ArrowIcon />
              </Link>
            </div>

          </div>

          <div
            className={`${isFa ? "order-1 lg:order-2" : "order-2 lg:order-2"} relative`}
          >
            <div
              className={`absolute -top-5 h-32 w-32 rounded-tl-[55px] rounded-br-[55px] border border-[#D98243]/30 ${
                isFa ? "-right-5" : "-left-5"
              }`}
            />

            <div className="relative overflow-hidden rounded-tl-[100px] rounded-br-[100px] bg-[#E7E9DF] shadow-[0_25px_70px_rgba(23,53,43,0.12)]">
              <img
                src="/images/brand/faqiri-about-brand.png"
                alt={
                  isFa
                    ? "نشان فقیری روی پس‌زمینهٔ سبز و طلایی"
                    : "FAQiRi emblem on an emerald and gold background"
                }
                className="aspect-square w-full object-cover object-center"
                loading="eager"
              />

            </div>

            <div
              className={`absolute -bottom-6 rounded-2xl border border-[#17352B]/5 bg-white px-6 py-5 shadow-xl ${
                isFa ? "-left-3 sm:-left-8" : "-right-3 sm:-right-8"
              }`}
            >
              <p className="text-xs text-[#8A968F]">{t.journey}</p>
              <p
                className="mt-1 text-2xl font-extrabold text-[#176B50]"
                dir="ltr"
              >
                2022 — 2026
              </p>
              <p className="mt-1 text-xs text-[#64766D]">{t.journeyYears}</p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section id="our-story" className="scroll-mt-24 bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-16">
          <div className="mb-10">
            <SectionLabel>{t.storyLabel}</SectionLabel>
          </div>

          <h2 className="mb-8 max-w-5xl text-start text-balance text-[2rem] font-bold leading-[1.2] tracking-tight sm:text-[2.25rem] lg:text-[2.65rem]">
            {t.storyTitle1}
            <span className="text-[#B86D37]"> {t.storyHighlight}</span>
            <br />
            {t.storyTitle2}
          </h2>

          <div className="mb-10 h-1 w-20 rounded-full bg-[#D98243]" />

          <p className="mb-10 max-w-5xl text-start text-base leading-7 text-[#64766D]">
            {t.storyIntro}
          </p>

          <div className="grid items-start gap-x-12 gap-y-8 text-start text-[#64766D] lg:grid-cols-2">
            {[t.storyParagraphs.slice(0, 2), t.storyParagraphs.slice(2)].map(
              (column, columnIndex) => (
                <div key={columnIndex} className="space-y-6">
                  {column.map((paragraph, index) => (
                    <p key={index} className="text-base leading-7">
                      {paragraph}
                    </p>
                  ))}
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-16">
          <div className="relative overflow-hidden border border-[#2D8065] bg-gradient-to-br from-[#176B50] to-[#12503B] px-6 py-12 text-center sm:px-10 md:px-16 md:py-14">
            <div className="relative mx-auto max-w-3xl">
              <div className="flex justify-center">
                <SectionLabel light>{t.ctaLabel}</SectionLabel>
              </div>

              <h2 className="mt-6 text-[2.15rem] font-bold leading-[1.2] text-white sm:text-[2.5rem] md:text-[2.85rem]">
                {t.ctaTitle}
                <span className="block text-[#F0C89F]">{t.ctaHighlight}</span>
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-[1.0625rem]">
                {t.ctaDescription}
              </p>

              <div className="mt-7 flex justify-center">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-3 bg-[#F4F0E6] px-7 py-3.5 font-bold text-[#0B1714] transition-colors duration-200 hover:bg-[#E8D8BC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0C89F]"
                >
                  {t.ctaButton}
                  <ArrowIcon />
                </Link>
              </div>

              <p className="mt-7 text-sm font-medium text-white/70">
                {t.slogan}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
