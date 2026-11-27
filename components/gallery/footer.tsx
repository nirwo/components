import { catalog } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e4dcd0] px-4 py-8 text-sm text-[#4f4940] dark:border-[#34302a] dark:text-[#c4baad]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {catalog.length} self-contained instruments. Copy a file, keep the Tailwind classes.
        </p>
        <p className="font-serif italic text-[#1d1a16] dark:text-[#f4efe6]">Cairn</p>
      </div>
    </footer>
  );
}
