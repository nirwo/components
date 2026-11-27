"use client";

import Link from "next/link";
import { useTheme } from "@/components/gallery/theme";

function Mark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect x="4" y="21" width="24" height="4.5" rx="2" className="fill-[#b5522a] dark:fill-[#e7a36f]" />
      <rect x="8" y="14" width="16" height="4.5" rx="2" className="fill-[#1f6a4e] dark:fill-[#8fd0b4]" />
      <rect x="11" y="7" width="10" height="4.5" rx="2" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
    </svg>
  );
}

function ThemeToggle() {
  const { toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e4dcd0] bg-[#fffcf6] text-[#1d1a16] transition-colors hover:border-[#b5522a] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6] dark:hover:border-[#e7a36f]"
    >
      <svg viewBox="0 0 24 24" className="hidden h-5 w-5 dark:block" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path strokeLinecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" />
      </svg>
      <svg viewBox="0 0 24 24" className="block h-5 w-5 dark:hidden" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z" />
      </svg>
    </button>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e4dcd0]/80 bg-[#f3efe6]/85 backdrop-blur-md dark:border-[#34302a] dark:bg-[#12110e]/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:py-4">
        <Link href="/" className="group flex min-w-0 items-center gap-3 rounded-xl">
          <Mark />
          <span className="min-w-0">
            <span className="block font-serif text-2xl italic leading-none tracking-tight text-[#1d1a16] dark:text-[#f4efe6]">
              Cairn
            </span>
            <span className="mt-1 block truncate text-xs text-[#4f4940] dark:text-[#c4baad]">
              Dashboard instruments in ink and copper
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/prism"
            className="inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-[#1d1a16] underline-offset-4 hover:underline dark:text-[#f4efe6]"
          >
            Prism kit
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
