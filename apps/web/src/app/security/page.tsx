import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, Lock, Scale, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { PublicPageLayout } from "@/components/shared/public-page-layout";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Security & Data Protection",
  description:
    "How Vaultz protects your personal financial records with strict account isolation, encryption, 2-step sign-in, and device biometrics.",
};

const SECURITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Only you can see your accounts",
    description:
      "Every account, ledger entry, budget, and savings goal belongs strictly to your profile. No other user can ever access or view your records.",
  },
  {
    icon: KeyRound,
    title: "2-step sign-in & Face/Fingerprint lock",
    description:
      "Protect your sign-in with an authenticator app or email verification code, and keep the Android app locked behind your phone's biometrics.",
  },
  {
    icon: Lock,
    title: "Encrypted from end to end",
    description:
      "Everything sent between your browser or Android phone and Vaultz is encrypted in transit, and passwords are never stored in readable form.",
  },
  {
    icon: Scale,
    title: "Exact to the last cent",
    description:
      "Account balances and transfers update atomically using exact decimal calculations, preventing rounding errors or double-counted transfers.",
  },
];

export default function SecurityPage() {
  return (
    <PublicPageLayout>
      <article className="space-y-8">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <Badge variant="default">Trust &amp; Safety</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Security &amp; Data Protection
          </h1>
          <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
            Clear, dependable safeguards to keep your financial records private,
            accurate, and under your control on both web and Android.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          {SECURITY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title}>
                <CardHeader className="space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{pillar.title}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardContent className="space-y-3 p-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Reporting a Security Concern
            </h2>
            <p>
              If you ever spot a suspicious issue or potential security flaw,
              please contact us privately at{" "}
              <a
                href={`mailto:${SITE_CONFIG.securityEmail}`}
                className="font-medium text-[var(--accent)] hover:underline"
              >
                {SITE_CONFIG.securityEmail}
              </a>{" "}
              so we can investigate right away. You can also read our{" "}
              <Link
                href="/privacy"
                className="font-medium text-[var(--accent)] hover:underline"
              >
                Privacy Policy
              </Link>{" "}
              to learn how your information is handled.
            </p>
          </CardContent>
        </Card>
      </article>
    </PublicPageLayout>
  );
}
