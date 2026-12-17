export interface GradesReviewsOptions {
  /** Add the Grades.com loader before </body> on pages with a widget. Default true. */
  loader?: boolean;
  /** The shortcode name. Default "gradesReviews". */
  shortcode?: string;
}

export interface WidgetOptions {
  type?: string;
  key?: string;
  widget?: string;
  [setting: string]: unknown;
}

declare function plugin(eleventyConfig: unknown, options?: GradesReviewsOptions): void;

declare namespace plugin {
  const LOADER_URL: string;
  function renderWidget(ref: string, options?: string | WidgetOptions): string;
  function renderLoader(): string;
  function addLoader(html: string): string;
}

export = plugin;
