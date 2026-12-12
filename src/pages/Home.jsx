import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Headphones,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";

import { useSite } from "../site/SiteContext.jsx";

const homeCategories = [
  { id: "electronics", image: "/images/categories/electronics.webp" },
  { id: "care", image: "/images/categories/health-care.webp" },
  { id: "decor", image: "/images/categories/decorative-items.webp" },
  { id: "beauty", image: "/images/categories/accessory.webp" },
  { id: "home", image: "/images/categories/home-appliances.webp" },
];

const whyIcons = [ShieldCheck, Zap, Headphones, Star];

const colors = {
  deep: "#0F3D2E",
  foreground: "#17352B",
  primary: "#176B50",
  accent: "#D98243",
  background: "#F5F2E9",
  surface: "#EBF0E8",
  card: "#DFE9DF",
  muted: "#65766D",
};

function SectionTitle({ children }) {
  return (
    <div className="flex items-center justify-center gap-4">
      <span className="h-px w-16 bg-[#17352B]/30 dark:bg-white/30" />

      <h2 className="text-center text-3xl font-bold text-[#17352B] dark:text-[#F3F0E8]">
        {children}
      </h2>

      <span className="h-px w-16 bg-[#17352B]/30 dark:bg-white/30" />
    </div>
  );
}

/* HERO SLIDER */

function Hero() {
  const { t, lang } = useSite();
  const slide = t.heroSlides[0];

  return (
    <section className="relative isolate flex min-h-[460px] items-center justify-center overflow-hidden bg-[#0F3D2E] text-[#F3F0E8] sm:min-h-[620px] lg:min-h-[680px]">
      <picture className="absolute inset-0 z-0 block">
        <source media="(max-width: 639px)" srcSet="/images/heroes/HERO1.png" />
        <img
          src="/images/heroes/HERO2.png"
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-center sm:object-[center_56%]"
        />
      </picture>

      <div className="absolute inset-0 z-10 bg-[#06271f]/35" />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#06271f]/30 via-transparent to-[#06271f]/45" />

      <div className="relative z-20 mx-auto flex w-full max-w-7xl self-end justify-center px-4 pt-12 pb-[6cm] text-center sm:self-center sm:px-8 sm:py-20 lg:px-12 xl:px-16">
        <div
          dir={lang === "fa" ? "rtl" : "ltr"}
          className="max-w-3xl text-center"
        >
          <h1 className="mx-auto max-w-3xl text-balance text-[18px] leading-[1.2] font-extrabold drop-shadow-md sm:text-5xl sm:leading-[1.15] lg:text-6xl">
            {slide.a}
            <span className="mt-1 block text-[#D98243]">{slide.b}</span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl break-words text-[11px] leading-5 text-[#F3F0E8] drop-shadow sm:mt-5 sm:text-lg sm:leading-8">
            {slide.p}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:mt-7 sm:gap-3">
            <Link
              to="/#categories"
              className="inline-flex min-h-8 items-center gap-1 rounded-md bg-[#D98243] px-2 py-1.5 text-[11px] font-semibold text-white shadow-lg transition hover:brightness-110 sm:min-h-10 sm:gap-2 sm:rounded-none sm:px-6 sm:py-3 sm:text-base"
            >
              {t.explore}

              <ArrowRight className="size-3 rtl:rotate-180 sm:size-4" />
            </Link>

            <Link
              to="/about"
              className="inline-flex min-h-8 items-center rounded-md bg-white px-2 py-1.5 text-[11px] font-semibold text-[#D98243] transition hover:bg-[#F5F2E9] sm:min-h-10 sm:rounded-none sm:px-6 sm:py-3 sm:text-base"
            >
              {t.aboutBtn}
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}

/* HOME PAGE */

export default function Home() {
  const { t } = useSite();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));
    if (sectionId === "about") {
      navigate("/about", { replace: true });
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, navigate]);

  return (
    <>
      {/* HERO */}

      <Hero />

      {/* CATEGORIES */}

      <section
        id="categories"
        className="mx-auto max-w-7xl scroll-mt-8 px-6 pt-16"
      >
        <SectionTitle>{t.ourCategories}</SectionTitle>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {homeCategories.map((category, k) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}#products`}
              className="group bg-[#DFE9DF] p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:bg-[#1B3029]"
            >
              <div className="overflow-hidden bg-[#F5F2E9] dark:bg-[#12231E]">
                <img
                  src={category.image}
                  alt={t.cats[k]}
                  loading="lazy"
                  className="aspect-[10/9] w-full object-cover transition group-hover:scale-105"
                />
              </div>

              <p className="mt-3 font-semibold text-[#17352B] dark:text-[#F3F0E8]">
                {t.cats[k]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE FAQIRI */}

      <section className="mx-auto max-w-7xl px-6 pt-20 pb-[4cm]">
        <SectionTitle>{t.why}</SectionTitle>

        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {t.whyItems.map((item, k) => {
            const Icon = whyIcons[k] ?? Star;

            return (
              <div
                key={item}
                className="bg-[#DFE9DF] p-6 text-center dark:bg-[#1B3029]"
              >
                <Icon className="mx-auto size-5 text-[#176B50] dark:text-[#1E8A67] sm:size-9" />

                <p className="mt-3 font-semibold text-[#17352B] dark:text-[#F3F0E8]">
                  {item}
                </p>
              </div>
            );
          })}
        </div>
      </section>

    </>
  );
}
