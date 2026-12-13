export const SITE_CONFIG = {
  name: "Vaultz",
  tagline: "Personal Finance, Quietly Organized",
  description:
    "Calm, multi-currency personal finance management for accounts, transactions, smart transfers, purpose vaults, budgets, savings goals, and reports.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://vaultz.zreon.space",
  apiUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "https://vaultz-api.zreon.space",
  githubUrl: "https://github.com/zreonx/vaultz",
  releasesUrl: "https://github.com/zreonx/vaultz/releases",
  issuesUrl: "https://github.com/zreonx/vaultz/issues",
  androidReleaseVersion: "1.1.0",
  androidApkUrl:
    "https://github.com/zreonx/vaultz/releases/download/v1.1.0/vaultz-mobile-1.1.0.apk",
  androidChecksumUrl:
    "https://github.com/zreonx/vaultz/releases/download/v1.1.0/vaultz-mobile-1.1.0.apk.sha256",
  supportEmail: "support@zreon.space",
  privacyEmail: "privacy@zreon.space",
  securityEmail: "security@zreon.space",
  legalLastUpdated: "December 13, 2026",
} as const;
