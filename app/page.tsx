import { Suspense } from "react";
import { Gallery } from "@/components/gallery/Gallery";

export default function HomePage() {
  return (
    <main id="content">
      <Suspense fallback={<p className="cs-page cs-loading">Loading the shelf.</p>}>
        <Gallery />
      </Suspense>
    </main>
  );
}
