import Script from "next/script";

/**
 * A VibeSwap cross-promotion card. It shows one of the owner's other apps
 * (vibeswap.dev renders it in a Shadow DOM, so site styles can't reach it).
 * The slot id is fixed for this site in VibeSwap; if VibeSwap has no ad to
 * show, the placeholder stays empty and takes no space.
 */
export function VibeSwapSlot({ slot, className }: { slot: string; className?: string }) {
  return (
    <>
      <div data-vibe-slot={slot} className={className} />
      <Script src="https://vibeswap.dev/embed.js" strategy="lazyOnload" />
    </>
  );
}
