import { Link } from "react-router-dom";
import { Mail, MapPin } from "lucide-react";
import SocialRow from "../site/social.jsx";
import { useSite } from "../site/SiteContext.jsx";

export default function Footer() {
  const { t } = useSite();

  return (
    <footer className="mt-8 bg-[var(--bg-surface,#0f3d2e)] text-[var(--text-main,#f3f0e8)] dark:bg-[var(--bg-surface,#081310)] dark:text-[var(--text-main,#f3f0e8)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-6 md:grid-cols-3">
        {/* Quick Links */}
        <div className="min-w-0">
          <h3 className="mb-2 font-semibold">{t.quickLinks}</h3>

          <ul className="space-y-1.5 text-sm text-[var(--text-muted,#c5d2c8)] dark:text-[var(--text-muted,#a7b5ad)]">
            <li>
              <Link to="/" className="transition hover:text-[var(--color-accent,#d98243)]">
                {t.home}
              </Link>
            </li>

            <li>
              <Link to="/#about" className="transition hover:text-[var(--color-accent,#d98243)]">
                {t.about}
              </Link>
            </li>

            <li>
              <Link
                to="/#categories"
                className="transition hover:text-[var(--color-accent,#d98243)]"
              >
                {t.categories}
              </Link>
            </li>

            <li>
              <Link to="/contact" className="transition hover:text-[var(--color-accent,#d98243)]">
                {t.contact}
              </Link>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="min-w-0">
          <h3 className="mb-2 font-semibold">{t.followUs}</h3>

          <SocialRow className="mt-3" />
        </div>

        {/* Contact */}
        <div className="min-w-0">
          <h3 className="mb-2 font-semibold">{t.contactUs}</h3>

          <ul className="space-y-2 text-sm text-[var(--text-muted,#c5d2c8)] dark:text-[var(--text-muted,#a7b5ad)]">
            <li className="flex min-w-0 items-center gap-2">
              <Mail className="size-4 shrink-0 text-[var(--color-accent,#d98243)]" />

              <a
                dir="ltr"
                href={`mailto:${t.emailValue}`}
                className="break-all transition hover:text-[var(--color-accent,#d98243)]"
              >
                {t.emailValue}
              </a>
            </li>

            <li className="flex min-w-0 items-center gap-2">
              <MapPin className="size-4 shrink-0 text-[var(--color-accent,#d98243)]" />

              <span>{t.location}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-[var(--text-muted,#c5d2c8)]/20">
        <div className="mx-auto max-w-7xl px-6 py-3 text-center text-xs text-[var(--text-muted,#c5d2c8)] dark:text-[var(--text-muted,#a7b5ad)]">
          <span>{t.rights}</span>
        </div>
      </div>
    </footer>
  );
}
