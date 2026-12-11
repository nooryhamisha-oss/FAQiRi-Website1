import { useState } from "react";
import { NavLink } from "react-router-dom";

import { Menu, Moon, Sun, X } from "lucide-react";

import { useSite } from "../site/SiteContext.jsx";

export default function Navbar() {
  const { t, lang, setLang, dark, toggleDark } = useSite();

  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: t.home },
    { to: "/shop", label: lang === "fa" ? "فروشگاه" : "Shop" },
    { to: "/about", label: t.about },
    {
      to: "/ai-assistant",
      label: lang === "fa" ? "\u062f\u0633\u062a\u06cc\u0627\u0631 \u0647\u0648\u0634\u0645\u0646\u062f" : "AI Assistant",
    },
    {
      to: "/contact",
      label: lang === "fa" ? "\u0627\u0631\u062a\u0628\u0627\u0637 \u0628\u0627 \u0645\u0627" : "Contact Us",
    },
  ];

  const navCls =
    "whitespace-nowrap text-sm font-medium text-[var(--text-main,#17352b)]/85 transition hover:text-[var(--color-accent,#d98243)] dark:text-[var(--text-main,#f3f0e8)]/85";

  const activeCls = "!text-[var(--color-primary,#176b50)] border-b-2 border-[var(--color-primary,#176b50)] pb-1 dark:!text-[var(--color-primary,#1e8a67)] dark:border-[var(--color-primary,#1e8a67)]";

  const controlCls = "rounded-full p-2 transition hover:bg-[var(--bg-card,#dfe9df)]/60 dark:hover:bg-[var(--bg-card,#1b3029)]/60";

  return (
    <header className="sticky inset-x-0 top-0 z-30 border-b border-[var(--text-muted,#65766d)]/20 bg-[var(--bg-main,#f5f2e9)]/95 text-[var(--text-main,#17352b)] shadow-sm backdrop-blur transition-colors dark:border-[var(--text-muted,#a7b5ad)]/20 dark:bg-[var(--bg-surface,#12231e)]/95 dark:text-[var(--text-main,#f3f0e8)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-5 xl:flex 2xl:gap-6"
          aria-label="Main navigation"
        >
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `${navCls} ${isActive ? activeCls : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex w-full shrink-0 items-center justify-between gap-2 text-[var(--text-main,#17352b)] dark:text-[var(--text-main,#f3f0e8)] xl:w-auto xl:justify-normal">
          {/* Language */}
          <div className="me-1 flex items-center text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-1.5 py-1 ${lang === "en" ? "text-[var(--color-accent,#d98243)]" : ""}`}
            >
              EN
            </button>

            <span className="opacity-50">|</span>

            <button
              type="button"
              onClick={() => setLang("fa")}
              className={`px-1.5 py-1 ${lang === "fa" ? "text-[var(--color-accent,#d98243)]" : ""}`}
            >
              فارسی
            </button>
          </div>

          {/* Theme */}
          <button
            type="button"
            onClick={toggleDark}
            aria-label="Toggle theme"
            className={controlCls}
          >
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          {/* Mobile Menu */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
            className={`order-first me-auto xl:hidden ${controlCls}`}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <nav
          className="mx-4 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl bg-[var(--bg-surface,#ebf0e8)]/95 p-4 text-[var(--text-main,#17352b)] shadow-xl backdrop-blur dark:bg-[var(--bg-surface,#12231e)]/95 dark:text-[var(--text-main,#f3f0e8)] xl:hidden"
          aria-label="Mobile navigation"
        >
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-3 transition hover:bg-[var(--bg-card,#dfe9df)]/60 dark:hover:bg-[var(--bg-card,#1b3029)]/60 ${
                  isActive ? "text-[var(--color-primary,#176b50)] dark:text-[var(--color-primary,#1e8a67)]" : "text-[var(--text-main,#17352b)] dark:text-[var(--text-main,#f3f0e8)]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
