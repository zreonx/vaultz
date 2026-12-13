import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { PublicPageLayout } from "@/components/shared/public-page-layout";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Cookie & Storage Policy",
  description:
    "Full transparency on every cookie and local storage key Vaultz uses—zero ad trackers, strictly essential session and preference storage only.",
};

const STORAGE_ENTRIES = [
  {
    name: "vaultz.jwt",
    type: "Strictly Necessary Cookie (HttpOnly)",
    purpose: "Keeps your authenticated session active and isolated securely.",
    duration: "Session / Token Expiry",
  },
  {
    name: "vaultz_theme",
    type: "Preference (localStorage)",
    purpose: "Remembers your Light, Dark, or System display theme across visits.",
    duration: "Persistent until cleared",
  },
  {
    name: "vaultz.active_account_id",
    type: "Preference (localStorage)",
    purpose: "Restores your last selected personal account container.",
    duration: "Persistent until cleared",
  },
  {
    name: "vaultz.hide_header_balance",
    type: "Preference (localStorage)",
    purpose: "Remembers whether privacy balance masking is enabled.",
    duration: "Persistent until cleared",
  },
  {
    name: "vaultz_spotlight_tour_completed_v2",
    type: "Preference (localStorage)",
    purpose: "Prevents the interactive onboarding tour from repeating.",
    duration: "Persistent until cleared",
  },
  {
    name: "vaultz.cookie_consent",
    type: "Preference (localStorage)",
    purpose: "Records your acknowledgment of this essential storage notice.",
    duration: "Persistent until cleared",
  },
];

export default function CookiePolicyPage() {
  return (
    <PublicPageLayout>
      <article className="space-y-8">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <Badge variant="default">Privacy Transparency</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Cookie &amp; Local Storage Policy
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Last updated: {SITE_CONFIG.legalLastUpdated} · Zero third-party
            analytics or advertising cookies
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            How Vaultz Uses Cookies &amp; Storage
          </h2>
          <p>
            Vaultz follows a strict privacy-by-design policy. We use only{" "}
            <strong className="text-[var(--foreground)]">
              strictly necessary authentication cookies
            </strong>{" "}
            and{" "}
            <strong className="text-[var(--foreground)]">
              first-party UI preference keys
            </strong>
            . We do not use advertising networks, behavioral profiling pixels,
            or third-party marketing cookies.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Complete Inventory of Stored Keys
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key Name</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Retention</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {STORAGE_ENTRIES.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell className="font-mono text-xs font-medium text-[var(--foreground)]">
                      {item.name}
                    </TableCell>
                    <TableCell className="text-xs text-[var(--muted-foreground)]">
                      {item.type}
                    </TableCell>
                    <TableCell className="text-xs text-[var(--muted-foreground)]">
                      {item.purpose}
                    </TableCell>
                    <TableCell className="text-xs text-[var(--muted-foreground)]">
                      {item.duration}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Managing Your Browser Storage
          </h2>
          <p>
            You can clear or block cookies and local storage at any time in your
            browser settings. Disabling strictly necessary cookies (
            <code>vaultz.jwt</code>) will sign you out and prevent authenticated
            access to your personal dashboard.
          </p>
        </section>
      </article>
    </PublicPageLayout>
  );
}
