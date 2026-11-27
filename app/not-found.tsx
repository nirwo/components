import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-[#1d1a16] dark:text-[#f4efe6]">
      <p className="text-xs uppercase tracking-[0.16em] text-[#4f4940] dark:text-[#c4baad]">Missing</p>
      <h1 className="mt-2 font-serif text-4xl italic">That instrument is not on the shelf.</h1>
      <p className="mt-3 text-sm text-[#4f4940] dark:text-[#c4baad]">
        The page is not part of this gallery.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-full bg-[#8d3e1e] px-4 py-2 text-sm text-white dark:bg-[#e7a36f] dark:text-[#1d1a16]"
      >
        Back to the gallery
      </Link>
    </main>
  );
}
