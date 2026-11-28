import Link from "next/link";

import { EmptyState } from "@prism/react";

export default function NotFound() {
  return (
    <main id="content" className="cs-page cs-missing">
      <h1 className="pz-sr">Page not found</h1>
      <EmptyState
        headingLevel={2}
        title="That instrument is not on the shelf"
        action={
          <Link href="/" className="pz-btn" data-variant="primary" data-size="md">
            Back to the gallery
          </Link>
        }
      >
        The page is not part of this gallery. Every instrument is listed on the home page.
      </EmptyState>
    </main>
  );
}
