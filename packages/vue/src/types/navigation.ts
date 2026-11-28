/** One tab. Its panel is the slot named after `id`. */
export interface TabItem {
  id: string;
  label: string;
  isDisabled?: boolean;
}

/** One link in a `SiteNav`. `isCurrent` marks the page the visitor is on. */
export interface SiteNavLink {
  label: string;
  href: string;
  isCurrent?: boolean;
}

/** One accordion section. Its body is the slot named after `id`. */
export interface AccordionItem {
  id: string;
  title: string;
  isDefaultOpen?: boolean;
}

/** One level of a breadcrumb trail. Leave `href` out for a level with nowhere to link. */
export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** One step of a `Stepper`. */
export interface StepperStep {
  id: string;
  label: string;
  description?: string;
}

/** One action in a `Menu`. */
export interface MenuItem {
  id: string;
  label: string;
  isDisabled?: boolean;
  isDanger?: boolean;
}
