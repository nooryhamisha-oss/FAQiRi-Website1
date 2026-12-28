import { useRef, useState } from "react";
import { LoaderCircle, Mail, MapPin, Send, Type, User } from "lucide-react";

import { useSite } from "../site/SiteContext.jsx";
import SocialRow from "../site/social.jsx";

const MAX_ATTEMPTS = 3;

const wait = (milliseconds) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export default function Contact() {
  const { t } = useSite();
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [formError, setFormError] = useState("");
  const requestKey = useRef(crypto.randomUUID());

  const fields = [
    ["name", t.fName, User, "text", 100],
    ["email", t.fEmail, Mail, "email", 255],
    ["subject", t.fSubject, Type, "text", 150],
  ];
  const inputClass =
    "w-full rounded-xl border border-[#E3E6DF] bg-white px-4 py-3 ps-11 text-[#26352F] placeholder:text-[#65766D] focus:outline-none focus:ring-2 focus:ring-[#124D3D] dark:border-[#176B50]/30 dark:bg-[#0B1714] dark:text-[#F3F0E8]";

  async function onSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const nextErrors = {};
    const name = String(values.name ?? "").trim();
    const email = String(values.email ?? "").trim();
    const subject = String(values.subject ?? "").trim();
    const message = String(values.message ?? "").trim();

    if (!name || name.length > 100) nextErrors.name = t.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255)
      nextErrors.email = t.errEmail;
    if (!subject || subject.length > 150) nextErrors.subject = t.errSubject;
    if (message.length < 10 || message.length > 1000)
      nextErrors.message = t.errMessage;

    setStatus("validating");
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length) {
      setStatus("failed");
      return;
    }

    const payload = {
      name,
      email,
      subject,
      message,
      website: String(values.contactWebsite ?? values.website ?? "").trim(),
    };
    setStatus(navigator.onLine ? "sending" : "waiting");

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      if (!navigator.onLine) {
        setStatus("waiting");
        setFormError(t.contactOffline);
        return;
      }
      if (attempt > 0) {
        setStatus("retrying");
        await wait(500 * 2 ** (attempt - 1));
      }

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const apiBase = (import.meta.env.VITE_CONTACT_API_URL || "").replace(/\/$/, "");
        const response = await fetch(`${apiBase}/api/contact`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": requestKey.current,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) {
          if (result.retryable !== false && response.status >= 500 && attempt < MAX_ATTEMPTS - 1) continue;
          setStatus("failed");
          setFormError(response.status >= 500 && result.retryable !== false ? t.contactFailed : (result.message || t.contactInvalid));
          return;
        }
        form.reset();
        requestKey.current = crypto.randomUUID();
        setErrors({});
        setStatus("sent");
        return;
      } catch {
        if (attempt === MAX_ATTEMPTS - 1) {
          setStatus(navigator.onLine ? "failed" : "waiting");
          setFormError(navigator.onLine ? t.contactFailed : t.contactOffline);
          return;
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }
  }

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-6 px-6 pb-10 pt-28 sm:pt-32 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#E3E6DF] bg-[#F6F3EC] p-7 shadow-sm dark:border-[#176B50]/30 dark:bg-[#12231E]">
            <h2 className="text-2xl font-bold text-[#17352B] dark:text-[#F3F0E8]">
              {t.getInTouch}
            </h2>
            <ul className="mt-6 space-y-6">
              {[
                  [Mail, t.email, t.emailContact],
                [MapPin, t.address, t.location],
              ].map(([Icon, heading, value]) => (
                <li key={heading} className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#124D3D] text-[#F5F2E9]">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#17352B] dark:text-[#F3F0E8]">
                      {heading}
                    </p>
                    <p dir="auto" className="break-words text-[#65766D] dark:text-[#A7B5AD]">
                      {value}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[#E3E6DF] bg-[#F6F3EC] p-7 shadow-sm dark:border-[#176B50]/30 dark:bg-[#12231E]">
            <h2 className="text-2xl font-bold text-[#17352B] dark:text-[#F3F0E8]">
              {t.followUs}
            </h2>
            <SocialRow className="mt-4" />
          </div>
        </div>

        <form
          id="form"
          onSubmit={onSubmit}
          onChange={() => {
            if (status !== "sending" && status !== "retrying") requestKey.current = crypto.randomUUID();
          }}
          noValidate
          className="scroll-mt-8 rounded-3xl border border-[#E3E6DF] bg-white p-7 shadow-[0_12px_40px_-28px_rgba(18,77,61,0.35)] dark:border-[#176B50]/30 dark:bg-[#12231E]"
        >
          <h2 className="text-2xl font-bold text-[#17352B] dark:text-[#F3F0E8]">
            {t.sendMessage}
          </h2>
          <div className="mt-6 space-y-4">
            <div aria-hidden="true" className="sr-only">
              <label htmlFor="contact-website-check">Website</label>
              <input id="contact-website-check" name="contactWebsite" tabIndex={-1} autoComplete="new-password" />
            </div>
            {fields.map(([name, placeholder, Icon, type, maxLength]) => (
              <div key={name}>
                <div className="relative">
                  <Icon className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-[#65766D]" />
                  <input
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    aria-label={placeholder}
                    maxLength={maxLength}
                    className={inputClass}
                  />
                </div>
                {errors[name] && (
                  <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
            <div>
              <textarea
                name="message"
                rows={6}
                placeholder={t.fMessage}
                aria-label={t.fMessage}
                maxLength={1000}
                className={`${inputClass} ps-4`}
              />
              {errors.message && (
                <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                  {errors.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={status === "sending" || status === "retrying"}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E97935] py-3.5 font-semibold text-white transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#124D3D] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
            >
              {status === "sending" || status === "retrying" ? (
                <><LoaderCircle className="size-4 animate-spin" />{status === "retrying" ? t.contactRetrying : t.contactSending}</>
              ) : (
                <>{t.send} <Send className="size-4" /></>
              )}
            </button>
            {status === "sent" && (
              <p
                role="status"
                className="rounded-xl bg-[#176B50]/10 p-3 text-center font-medium text-[#124D3D] dark:text-[#1E8A67]"
              >
                {t.sent}
              </p>
            )}
            {formError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-center font-medium text-red-800 dark:bg-red-950/40 dark:text-red-200">
                {formError} {status !== "waiting" && <span>{t.contactTryAgain}</span>}
              </p>
            )}
          </div>
        </form>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#176B50]/20">
          <iframe
            title={t.office}
            loading="lazy"
            className="h-80 w-full"
            src="https://www.openstreetmap.org/export/embed.html?bbox=66.98%2C36.62%2C67.22%2C36.79&layer=mapnik&marker=36.709%2C67.1109"
          />
          <div className="absolute start-4 top-4 rounded-xl bg-[#F5F2E9]/95 px-4 py-2 shadow-md dark:bg-[#0B1714]/95">
            <p className="font-semibold text-[#17352B] dark:text-[#F3F0E8]">
              {t.location}
            </p>
            <p className="text-xs text-[#65766D] dark:text-[#A7B5AD]">
              {t.office}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
