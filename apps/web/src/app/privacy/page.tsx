import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { PublicPageLayout } from "@/components/shared/public-page-layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Vaultz collects, uses, isolates, and protects your personal financial records globally under GDPR, CCPA/CPRA, and RA 10173.",
};

export default function PrivacyPolicyPage() {
  return (
    <PublicPageLayout>
      <article className="space-y-8">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <Badge variant="default">Global Privacy Compliance</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Last updated: {SITE_CONFIG.legalLastUpdated} · Applies to{" "}
            <span className="text-[var(--foreground)]">vaultz.zreon.space</span>{" "}
            and Vaultz Mobile
          </p>
        </header>

        <Card>
          <CardContent className="space-y-3 p-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
            <p className="font-semibold text-[var(--foreground)]">
              Summary at a Glance
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                We collect only what you explicitly provide to operate your
                personal finance workspace (account profile and your entered
                ledgers).
              </li>
              <li>
                We never request bank logins or third-party bank aggregation
                credentials.
              </li>
              <li>
                We <strong>never sell</strong> your personal data, never serve
                advertising, and never load third-party tracking analytics.
              </li>
              <li>
                Every database query and record is isolated to your owning{" "}
                <code>UserId</code>.
              </li>
            </ul>
          </CardContent>
        </Card>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            1. Information You Provide
          </h2>
          <p>
            When you create a Vaultz account or log financial records, we
            process:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-[var(--foreground)]">
                Account &amp; Authentication Information:
              </strong>{" "}
              Email address, full name, preferred default currency, PBKDF2-SHA256
              password hash (we never store plaintext passwords), and optional
              two-factor authentication settings.
            </li>
            <li>
              <strong className="text-[var(--foreground)]">
                User-Entered Financial Records:
              </strong>{" "}
              Accounts, balances, income/expense/transfer entries, categories,
              purpose vaults, budgets, savings goals, recurring schedules, IOU
              records, wishlist items, and quick notes that you enter directly.
            </li>
            <li>
              <strong className="text-[var(--foreground)]">
                Operational Security Logs:
              </strong>{" "}
              Minimal server request logs (timestamps, status codes, route
              paths, and request Trace IDs) used strictly for reliability and
              abuse prevention. We exclude passwords, tokens, and sensitive
              payload bodies from logs.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            2. Legal Bases &amp; Regional Rights (GDPR, CCPA/CPRA, RA 10173)
          </h2>
          <p>
            Depending on your jurisdiction—including the European Economic Area /
            UK (GDPR), California (CCPA/CPRA), and the Philippines (Data Privacy
            Act of 2012, RA 10173)—we process personal data under contractual
            necessity (to deliver the service you requested), legitimate
            interests (security and service integrity), and your explicit
            consent where applicable.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-[var(--foreground)]">
                Right of Access &amp; Portability:
              </strong>{" "}
              You may view and export your transaction history as standard CSV
              files anytime from Reports.
            </li>
            <li>
              <strong className="text-[var(--foreground)]">
                Right to Rectification &amp; Erasure:
              </strong>{" "}
              You can edit or delete individual financial records directly in
              the web or mobile app, or request full account erasure by
              contacting{" "}
              <a
                href={`mailto:${SITE_CONFIG.privacyEmail}`}
                className="font-medium text-[var(--accent)] hover:underline"
              >
                {SITE_CONFIG.privacyEmail}
              </a>
              .
            </li>
            <li>
              <strong className="text-[var(--foreground)]">
                No Sale or Sharing for Targeted Advertising:
              </strong>{" "}
              Under CCPA/CPRA, Vaultz does not &ldquo;sell&rdquo; or
              &ldquo;share&rdquo; personal information with third parties.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            3. Storage, Security &amp; Data Retention
          </h2>
          <p>
            All API traffic between your browser or Android app and Vaultz
            servers is encrypted in transit via HTTPS/TLS. Authentication tokens
            on the web use <code>HttpOnly</code> session cookies, and mobile
            credentials are stored inside device hardware-backed secure storage
            (Android Keystore / iOS Keychain). See our{" "}
            <Link
              href="/security"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Security &amp; Data Protection
            </Link>{" "}
            page for architectural details. We retain your data while your
            account remains active or until you request deletion.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            4. Children&apos;s Privacy
          </h2>
          <p>
            Vaultz is intended for individuals aged 16 and older (or the minimum
            legal age of digital consent in your country). We do not knowingly
            collect personal information from children.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            5. Contact Our Privacy Team
          </h2>
          <p>
            To exercise data rights or ask privacy questions, email{" "}
            <a
              href={`mailto:${SITE_CONFIG.privacyEmail}`}
              className="font-medium text-[var(--accent)] hover:underline"
            >
              {SITE_CONFIG.privacyEmail}
            </a>{" "}
            or visit our{" "}
            <Link
              href="/contact"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Support &amp; Contact
            </Link>{" "}
            page.
          </p>
        </section>
      </article>
    </PublicPageLayout>
  );
}
