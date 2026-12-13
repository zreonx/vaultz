import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { PublicPageLayout } from "@/components/shared/public-page-layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing the use of the Vaultz personal finance web application and Android mobile release.",
};

export default function TermsOfServicePage() {
  return (
    <PublicPageLayout>
      <article className="space-y-8">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <Badge variant="default">Legal Agreement</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Terms of Service
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Last updated: {SITE_CONFIG.legalLastUpdated} · Applies to{" "}
            <span className="text-[var(--foreground)]">vaultz.zreon.space</span>{" "}
            and Vaultz Mobile
          </p>
        </header>

        <Card className="border-[var(--warning)]/30 bg-[var(--warning-soft)]">
          <CardContent className="space-y-2 p-5 text-sm leading-relaxed">
            <p className="font-semibold text-[var(--foreground)]">
              Important Financial &amp; Advisory Disclaimer
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Vaultz is a personal finance organization and bookkeeping tool.
              Nothing inside Vaultz constitutes financial, investment,
              accounting, legal, or tax advice. Always verify critical figures
              against official bank or tax records and consult a licensed
              professional before making major financial decisions.
            </p>
          </CardContent>
        </Card>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Vaultz on the web (
            <span className="text-[var(--foreground)]">{SITE_CONFIG.url}</span>)
            or via our official mobile application, you agree to these Terms of
            Service and our{" "}
            <Link
              href="/privacy"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            2. Account Responsibilities &amp; Acceptable Use
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              You are responsible for safeguarding your login password, device
              biometrics, and two-factor recovery codes.
            </li>
            <li>
              You retain full ownership of all financial data you enter into your
              account.
            </li>
            <li>
              You agree not to attempt unauthorized access to other users&apos;
              data, bypass authentication, overload infrastructure, or use Vaultz
              for unlawful financial activity.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            3. Multi-Currency Rates &amp; Calculation Accuracy
          </h2>
          <p>
            While Vaultz stores balances and ledger amounts using fixed-point
            decimal precision (<code>numeric(19,4)</code>), exchange rates
            fetched in calculators or cross-currency conversions are indicative
            reference benchmarks and may differ from rates applied by your bank,
            broker, or payment provider.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            4. Android APK Distribution
          </h2>
          <p>
            Official Android builds of Vaultz are published on our verified{" "}
            <a
              href={SITE_CONFIG.releasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              GitHub Releases
            </a>{" "}
            page along with SHA-256 checksums. You should verify file integrity
            before installing and avoid downloading builds from unverified
            third-party mirrors.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            5. Availability &amp; Limitation of Liability
          </h2>
          <p>
            Vaultz is provided &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; without warranties of uninterrupted availability.
            To the fullest extent permitted by applicable law, Vaultz and its
            maintainers are not liable for indirect, incidental, or
            consequential damages arising from your use of the service. We
            recommend exporting CSV backups periodically.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            6. Contact
          </h2>
          <p>
            Questions about these terms may be sent to{" "}
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="font-medium text-[var(--accent)] hover:underline"
            >
              {SITE_CONFIG.supportEmail}
            </a>
            .
          </p>
        </section>
      </article>
    </PublicPageLayout>
  );
}
