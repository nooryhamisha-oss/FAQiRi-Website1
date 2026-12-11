import { Facebook, Instagram, Youtube } from "lucide-react";

function TikTok({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.91 5.63V9.01a7.3 7.3 0 0 0 4.27 1.37V7.3a4.3 4.3 0 0 1-3.21-1.48Z" />
    </svg>
  );
}

function XIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

export const socials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61593006398599",
    Icon: Facebook,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/faqiri_2022?igsi=MjVmNGVndGFrZWs2",
    Icon: Instagram,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@faqiri2022new?_r=1&_t=ZS-99PAHUFNrZF",
    Icon: TikTok,
  },
  {
    name: "X",
    href: "https://x.com/FAQiRi2022_1401",
    Icon: XIcon,
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@faqiri2022?si=5g1ih5z4Fw5CDJOQ",
    Icon: Youtube,
  },
];

export default function SocialRow({ className = "" }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {socials.map(({ name, href, Icon }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          className="flex size-10 items-center justify-center rounded-full bg-[#176B50] text-[#F5F2E9] transition hover:-translate-y-0.5 hover:bg-[#D98243] hover:text-white"
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
