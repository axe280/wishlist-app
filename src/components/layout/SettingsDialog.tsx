"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import {
  CheckIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
} from "@/components/ui/icons";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

function subscribeToTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot() {
  return false;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const isDark = React.useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const toggleTheme = () => {
    const nextTheme: Theme = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions).
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      description="Personalise your wishlist experience."
      icon={<SettingsIcon className="size-5" />}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-900/40">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-stone-700 shadow-sm ring-1 ring-stone-200 dark:bg-[#1d1b19] dark:text-amber-100 dark:ring-stone-800">
              {isDark ? (
                <MoonIcon className="size-5" />
              ) : (
                <SunIcon className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Dark mode</p>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Switch between light and dark theme.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Toggle dark mode"
            onClick={toggleTheme}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1d1b19]",
              isDark
                ? "bg-stone-900 dark:bg-amber-100"
                : "bg-stone-300 dark:bg-stone-700",
            )}
          >
            <span
              className={cn(
                "inline-block size-5 rounded-full bg-white shadow-sm transition-transform dark:bg-stone-900",
                isDark ? "translate-x-5" : "translate-x-0.5",
              )}
            />
          </button>
        </div>
        <p className="flex items-center gap-1.5 px-1 text-xs text-stone-500 dark:text-stone-400">
          <CheckIcon className="size-3.5" />
          Saved automatically on this device.
        </p>
      </div>
    </Modal>
  );
}
