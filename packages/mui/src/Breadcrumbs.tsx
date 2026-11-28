import Box from "@mui/material/Box";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbsProps = {
  /** Trail from the top level down. The last item is the current page. */
  items: ReadonlyArray<BreadcrumbItem>;
  /** Accessible name for the landmark. */
  label?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Shows where the current page sits in the hierarchy, with links back up. MUI Breadcrumbs. */
export function Breadcrumbs({ items, label = "Breadcrumb", className, sx }: BreadcrumbsProps) {
  const lastIndex = items.length - 1;
  return (
    <MuiBreadcrumbs aria-label={label} className={className} sx={[{ font: `500 14px/1.4 ${pz.fontBody}`, color: pz.inkSoft }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {items.map((item, index) =>
        index < lastIndex && item.href ? (
          <Link key={`${index}-${item.label}`} href={item.href} dir="auto" sx={{ color: pz.inkSoft, fontWeight: 500 }}>
            {item.label}
          </Link>
        ) : (
          <Box
            component="span"
            key={`${index}-${item.label}`}
            aria-current={index === lastIndex ? "page" : undefined}
            dir="auto"
            sx={{ color: index === lastIndex ? pz.ink : pz.inkSoft, fontWeight: index === lastIndex ? 600 : 500 }}
          >
            {item.label}
          </Box>
        ),
      )}
    </MuiBreadcrumbs>
  );
}
