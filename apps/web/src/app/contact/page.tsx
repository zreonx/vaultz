import type { Metadata } from "next";
import { Bug, ExternalLink, Mail, ShieldAlert, UserCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { PublicPageLayout } from "@/components/shared/public-page-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Reach the Vaultz team for general support, privacy & data deletion requests, bug reports, or security disclosures.",
};

export default function ContactPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-8">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <Badge variant="default">Support &amp; Trust</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Contact &amp; Support
          </h1>
          <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
            Need help with your account, want to exercise a privacy data
            request, or found a bug? Choose the channel that best fits your
            inquiry.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Mail className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">General Support</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Questions about accounts, mobile APK setup, or features.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <a href={`mailto:${SITE_CONFIG.supportEmail}`}>
                  {SITE_CONFIG.supportEmail}
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <UserCheck className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">
                Privacy &amp; Data Requests
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                GDPR / CCPA / Data Privacy Act inquiries, account erasure, or
                export assistance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <a href={`mailto:${SITE_CONFIG.privacyEmail}`}>
                  {SITE_CONFIG.privacyEmail}
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Security Disclosures</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Report authentication, isolation, or API security issues
                privately.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <a href={`mailto:${SITE_CONFIG.securityEmail}`}>
                  {SITE_CONFIG.securityEmail}
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--foreground)]">
                <Bug className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">
                Bug Reports &amp; Releases
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Track Android APK releases or report reproducible bugs publicly
                on GitHub.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a
                  href={SITE_CONFIG.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Issue
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <a
                  href={SITE_CONFIG.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Releases
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicPageLayout>
  );
}
