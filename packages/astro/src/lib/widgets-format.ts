import { numberFormatOf } from "../../../html/src/widgets-3.js";

export interface NumberFormatAttributes {
  "data-pz-locale"?: string;
  "data-pz-number-format"?: string;
}

/** Used when a format is given without a locale, so the server and the visitor's browser print the same text. */
const DEFAULT_LOCALE = "en-US";

/**
 * The attributes that tell a widget's behaviour how to print numbers. The same pair feeds
 * `formatterFor`, so the server render and every later redraw in the browser agree.
 */
export function numberFormatAttributes(locale?: string, numberFormat?: Intl.NumberFormatOptions): NumberFormatAttributes {
  return {
    "data-pz-locale": locale ?? (numberFormat ? DEFAULT_LOCALE : undefined),
    "data-pz-number-format": numberFormat ? JSON.stringify(numberFormat) : undefined,
  };
}

/** The formatter the behaviour module will build from those attributes. With neither, numbers print as they are. */
export function formatterFor(attributes: NumberFormatAttributes): (value: number) => string {
  const dataset = { pzLocale: attributes["data-pz-locale"], pzNumberFormat: attributes["data-pz-number-format"] };
  // numberFormatOf reads nothing but `dataset`, so a plain object stands in for the element on the server.
  return numberFormatOf({ dataset } as unknown as HTMLElement);
}
