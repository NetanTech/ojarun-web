"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "../../public/svg/svg";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

const footerLinks = {
  Company: [
    { label: "About us", href: "/about" },
    { label: "Contact us", href: "/contact-us" },
    { label: "FAQ", href: "/#faq" },
  ],
  Product: [
    { label: "Customer", href: "/#customer" },
    { label: "Agent", href: "/#agent" },
    { label: "Rider", href: "/#rider" },
  ],
  Terms: [
    { label: "Privacy policy", href: "/privacy-policy" },
    { label: "Terms & condition", href: "/terms-and-conditions" },
    { label: "Photo credits", href: "/photo-credits" },
  ],
};

const socials = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/olojarun",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@olojarun",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.16 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.78a8.18 8.18 0 0 0 4.76 1.52V6.86a4.85 4.85 0 0 1-1.01-.17z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "", // no account yet: hidden until a link is added
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/14pyPNuN5ht/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/ojarun/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: "mailto:hello@ojarun.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m2 7 10 7 10-7" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="w-full bg-primary px-6 pb-24 sm:px-10 pt-30 ">
      <div className="mx-auto max-w-[1100px]">
        <motion.div
          variants={stagger(0.1, 0.05)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="flex flex-col gap-12 md:flex-row md:gap-8"
        >
          {/* ── Left: Logo + Socials + Copyright ── */}
          <motion.div variants={fadeUp} className="flex flex-col gap-6 md:w-64">
            <Link href="/" aria-label="Ojarun home" className="inline-block transition-opacity hover:opacity-80">
              <Logo className="h-12 w-auto sm:h-16" />
            </Link>
            <div className="flex items-center gap-4 text-white">
              {socials.filter((s) => s.href).map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  {...(s.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="transition hover:text-white-70"
                >
                  {s.icon}
                </a>
              ))}
            </div>
            <p className="text-sm sm:text-base text-white/50">
              ©2026 Ojarun. All Rights Reserved
            </p>
          </motion.div>

          {/* ── Right: Link Columns ── */}
          <motion.div
            variants={stagger(0.08, 0)}
            className="flex flex-1 flex-wrap gap-10 md:justify-end"
          >
            {Object.entries(footerLinks).map(([group, links]) => (
              <motion.div key={group} variants={fadeUp} className="min-w-[120px]">
                <h3 className="mb-4 text-sm font-semibold text-white">
                  {group}
                </h3>
                <ul className="flex flex-col gap-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/60 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
}