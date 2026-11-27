import { Suspense } from "react";
import { Gallery } from "@/components/gallery/Gallery";

export default function HomePage() {
  return (
    <main id="content">
      <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10 text-sm text-[#4f4940] dark:text-[#c4baad]">Loading the shelf.</p>}>
        <Gallery />
      </Suspense>
    </main>
  );
}
