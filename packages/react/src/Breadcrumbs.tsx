import { cx } from "./cx";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbsProps = {
  /** Trail from the top level down. The last item is the current page. */
  items: ReadonlyArray<BreadcrumbItem>;
  /** Accessible name for the landmark. */
  label?: string;
  className?: string;
};

/** Shows where the current page sits in the hierarchy, with links back up. */
export function Breadcrumbs({ items, label = "Breadcrumb", className }: BreadcrumbsProps) {
  const lastIndex = items.length - 1;

  return (
    <nav aria-label={label} className={cx("pz-crumbs", className)}>
      <ol className="pz-crumbs__list">
        {items.map((item, index) => (
          <li key={`${index}-${item.label}`} className="pz-crumbs__item">
            {index < lastIndex && item.href ? (
              <a className="pz-crumbs__link" href={item.href} dir="auto">
                {item.label}
              </a>
            ) : (
              <span className="pz-crumbs__text" aria-current={index === lastIndex ? "page" : undefined} dir="auto">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
