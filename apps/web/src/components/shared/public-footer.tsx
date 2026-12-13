"use client";

import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { VaultzLogo } from "@/components/shared/vaultz-logo";
import { openCookieSettings } from "@/components/shared/cookie-consent-banner";

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Financial Notice */}
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <VaultzLogo size={26} />
              <span className="text-[15px] font-semibold tracking-tight text-[var(--foreground)]">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--muted-foreground)]">
              Calm personal finance across web and Android — built for privacy
              and everyday clarity.
            </p>
            <p className="max-w-sm text-[11px] leading-relaxed text-[var(--muted-foreground)]">
              Vaultz is a personal finance tracking app and does not provide
              financial, investment, legal, or tax advice. Exchange rates shown
              are for personal reference.
            </p>
          </div>

          {/* Product */}
          <div className="space-y-3 md:col-span-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Product
            </h3>
            <ul className="space-y-2 text-xs text-[var(--muted-foreground)]">
              <li>
                <Link
                  href="/#features"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/#mobile-app"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Android App
                </Link>
              </li>
              <li>
                <Link
                  href="/#privacy"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Downloads */}
          <div className="space-y-3 md:col-span-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Get Vaultz
            </h3>
            <ul className="space-y-2 text-xs text-[var(--muted-foreground)]">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Create account
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.androidApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[var(--foreground)]"
                >
                  <Download className="h-3 w-3 text-[var(--accent)]" />
                  Android APK
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[var(--foreground)]"
                >
                  Release notes
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Legal &amp; Trust
            </h3>
            <ul className="space-y-2 text-xs text-[var(--muted-foreground)]">
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/security"
                  className="transition-colors hover:text-[var(--foreground)]"
                >
                  Security Overview
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="cursor-pointer text-left transition-colors hover:text-[var(--foreground)]"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center">
          <p>
            © {currentYear} {SITE_CONFIG.name} ·{" "}
            <span className="text-[var(--foreground)]">vaultz.zreon.space</span>
          </p>
          <p>Private personal finance · Essential cookies only</p>
        </div>
      </div>
    </footer>
  );
}
