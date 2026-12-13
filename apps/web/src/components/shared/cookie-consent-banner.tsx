"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONSENT_STORAGE_KEY = "vaultz.cookie_consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "vaultz:open-cookie-settings";

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const existing = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!existing) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }

    const handleOpen = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    };
  }, []);

  const acknowledgeEssential = () => {
    try {
      window.localStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics: false,
          advertising: false,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage write errors
    }
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-label="Cookie and privacy notice"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3.5 shadow-md backdrop-blur-md"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          Vaultz uses essential cookies only to keep you signed in and remember
          your display theme — never ads or tracking.{" "}
          <Link
            href="/cookies"
            className="font-medium text-[var(--foreground)] underline-offset-4 hover:underline"
          >
            Cookie Policy
          </Link>{" "}
          ·{" "}
          <Link
            href="/privacy"
            className="font-medium text-[var(--foreground)] underline-offset-4 hover:underline"
          >
            Privacy
          </Link>
        </p>

        <div className="flex shrink-0 items-center justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            onClick={acknowledgeEssential}
            className="h-8 rounded-lg px-3.5 text-xs"
          >
            Got it
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={acknowledgeEssential}
            aria-label="Dismiss notice"
            className="h-8 w-8 rounded-lg p-0 text-[var(--muted-foreground)]"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
