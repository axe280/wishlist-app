"use client";

import * as React from "react";
import Link from "next/link";
import type { SharedUser } from "@/app/actions/sharing.actions";
import { SettingsDialog } from "@/components/layout/SettingsDialog";
import { ShareWishlist } from "@/components/wishlist/ShareWishlist";
import { MobileNav } from "@/components/ui/mobile-nav";
import { NavItem } from "@/components/ui/nav-item";
import {
  HomeIcon,
  MenuIcon,
  PlusIcon,
  SettingsIcon,
  ShareIcon,
  SparklesIcon,
  TagIcon,
  XIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export interface AppUser {
  name: string | null;
  email: string | null;
  image: string | null;
}

interface AppShellProps {
  user: AppUser;
  sharedWith: SharedUser[];
  sharedBy: SharedUser[];
  signOutSlot: React.ReactNode;
  children: React.ReactNode;
}

interface SidebarContentProps {
  user: AppUser;
  sharedCount: number;
  signOutSlot: React.ReactNode;
  onNavigate?: () => void;
  onOpenShare: () => void;
  onOpenSettings: () => void;
}

function SidebarContent({
  user,
  sharedCount,
  signOutSlot,
  onNavigate,
  onOpenShare,
  onOpenSettings,
}: SidebarContentProps) {
  const initials = (user.name || user.email || "U").slice(0, 1).toUpperCase();

  return (
    <>
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-900 text-white shadow-sm dark:bg-amber-100 dark:text-stone-950">
          <SparklesIcon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold tracking-tight">Wishful</p>
          <p className="truncate text-xs text-stone-500 dark:text-stone-400">
            Family wishlist
          </p>
        </div>
      </div>

      <nav className="space-y-1.5" aria-label="Main navigation">
        <Link
          href="/wishes/new"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-xl bg-stone-900 px-3 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
        >
          <PlusIcon className="size-[18px] shrink-0" />
          Add a wish
        </Link>
        <NavItem
          icon={<TagIcon className="size-[18px]" />}
          label="Categories"
          href="/categories"
          onClick={onNavigate}
        />
        <button
          type="button"
          onClick={onOpenShare}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <ShareIcon className="size-[18px] shrink-0" />
          <span className="flex-1">Share your wishlist</span>
          {sharedCount > 0 && (
            <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-600 dark:bg-stone-700 dark:text-stone-200">
              {sharedCount}
            </span>
          )}
        </button>
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <SettingsIcon className="size-[18px] shrink-0" />
          Settings
        </button>

        <div className="border-t border-stone-200 pt-5 dark:border-stone-800 pl-2">
          <div className="flex items-center gap-2">
            {user.image ? (
              <img
                width="96"
                height="96"
                src={user.image}
                alt=""
                className="size-8 shrink-0 rounded-full object-cover ring-2 ring-stone-100 dark:ring-stone-800"
              />
            ) : (
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-stone-200 text-sm font-semibold text-stone-600 dark:bg-stone-700 dark:text-stone-200">
                {initials}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {user.name || user.email}
              </p>
              {user.name && user.email && (
                <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                  {user.email}
                </p>
              )}
            </div>
            <div className="mb-auto">{signOutSlot}</div>
          </div>
        </div>
      </div>
    </>
  );
}

export function AppShell({
  user,
  sharedWith,
  sharedBy,
  signOutSlot,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  const sharedCount = sharedWith.length + sharedBy.length;

  React.useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const openShare = () => {
    setMobileMenuOpen(false);
    setShareOpen(true);
  };
  const openSettings = () => {
    setMobileMenuOpen(false);
    setSettingsOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-stone-800 dark:bg-[#161513]/90 lg:hidden">
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
          className="grid size-10 place-items-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-200 dark:hover:bg-stone-800"
        >
          <MenuIcon className="size-5" />
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-stone-900 text-white dark:bg-amber-100 dark:text-stone-950">
            <SparklesIcon className="size-4" />
          </span>
          Wishful
        </Link>
        <button
          type="button"
          aria-label="Open settings"
          onClick={() => setSettingsOpen(true)}
          className="grid size-10 place-items-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-200 dark:hover:bg-stone-800"
        >
          <SettingsIcon className="size-5" />
        </button>
      </header>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 cursor-default bg-stone-950/40 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        aria-label="Navigation menu"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[min(20rem,86vw)] flex-col overflow-y-auto border-r border-stone-200 bg-white px-5 py-5 shadow-2xl transition-transform duration-200 ease-out lg:z-20 lg:w-72 lg:translate-x-0 lg:px-5 lg:py-7 lg:shadow-none dark:border-stone-800 dark:bg-[#1d1b19]",
          mobileMenuOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-full lg:visible",
        )}
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 lg:hidden dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
        >
          <XIcon className="size-4" />
        </button>
        <SidebarContent
          user={user}
          sharedCount={sharedCount}
          signOutSlot={signOutSlot}
          onNavigate={closeMobileMenu}
          onOpenShare={openShare}
          onOpenSettings={openSettings}
        />
      </aside>

      {children}

      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-stone-800 dark:bg-[#1d1b19]/95 lg:hidden"
        aria-label="Mobile navigation"
      >
        <MobileNav
          icon={<HomeIcon className="size-5" />}
          label="Wishlist"
          active
          href="/"
        />
        <MobileNav
          icon={<ShareIcon className="size-5" />}
          label="Share"
          onClick={openShare}
        />

        <div>
          <Link
            href="/wishes/new"
            className="-mt-4 grid size-14 place-items-center rounded-2xl bg-stone-900 text-white shadow-lg shadow-stone-900/20 ring-4 ring-white transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:ring-[#161513] dark:hover:bg-amber-200 absolute left-1/2 -translate-x-1/2 top-0"
            aria-label="Add a wish"
          >
            <PlusIcon className="size-6" />
          </Link>
        </div>

        <MobileNav
          icon={<TagIcon className="size-5" />}
          label="Categories"
          href="/categories"
        />
        <MobileNav
          icon={<SettingsIcon className="size-5" />}
          label="Settings"
          onClick={() => setSettingsOpen(true)}
        />
      </nav>

      <ShareWishlist
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        sharedWith={sharedWith}
        sharedBy={sharedBy}
      />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}
