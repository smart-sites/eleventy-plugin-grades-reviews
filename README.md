# Grades.com reviews for Eleventy (11ty)

Show your Google reviews and reviews from other sites on an Eleventy site with a Grades.com review widget. Add one
shortcode to any template; new reviews appear on their own, with no rebuild.

The widget is plain HTML plus one small script, so it works in every Eleventy template language (Nunjucks, Liquid,
WebC, JavaScript, Markdown with shortcodes) and on every host.

## Layouts

Choose the design in Grades.com; the shortcode shows whichever one you pick:

- Rating badge
- Review button
- Carousel
- Grid
- List with replies
- Spotlight quote
- Floating badge

See them all at [grades.com/widgets](https://www.grades.com/widgets).

## Requirements

- Eleventy 1.0 or newer (tested with Eleventy 3)
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

```sh
npm install eleventy-plugin-grades-reviews
```

Add it to your Eleventy config:

```js
// eleventy.config.js
const gradesReviews = require("eleventy-plugin-grades-reviews");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(gradesReviews);
};
```

With an ESM config (`export default function`), use `import gradesReviews from "eleventy-plugin-grades-reviews";`.

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it

In any template:

```njk
<h2>What our customers say</h2>
{% gradesReviews "YOUR_WIDGET_ID" %}
```

That prints one empty element for the widget. The plugin adds the Grades.com loader script
(`https://app.grades.com/embed/widget.js`) once, just before `</body>`, on every HTML page that has a widget, however
many widgets the page has.

### A widget described by a layout and a key

If your embed code has a publishable key (`data-key="gk_pub_..."`) instead of a widget id, give the key; a value
starting with `gk_` is treated as a key. Add the layout as the second argument, and any other setting from the embed
code (without the `data-` prefix) in an object:

```njk
{% gradesReviews "gk_pub_...", "grid" %}
{% gradesReviews "gk_pub_...", { type: "carousel", theme: "dark", showRatingWord: true } %}
```

`showRatingWord` becomes `data-show-rating-word`; snake_case works too. In Liquid, which has no object literals, use
the layout string. Settings you do not give keep their value from Grades.com.

## Shortcode reference

| Argument | What it does |
| --- | --- |
| first | The saved widget id from Grades.com, or a publishable key starting with `gk_`. |
| second | A layout such as `carousel`, `grid`, `list`, `badge` or `pill`, or an object of settings. |
| `type` (in an object) | The layout. Defaults to `saved` with a widget id and `carousel` with a key. |
| anything else (in an object) | Becomes a `data-` setting of the widget, such as `theme: "dark"`. |

A shortcode with no widget id or key stops the build with a clear message instead of printing nothing.

## Plugin options

```js
eleventyConfig.addPlugin(gradesReviews, {
  loader: true,               // add the loader before </body> on pages with a widget (default true)
  shortcode: "gradesReviews", // the shortcode name (default "gradesReviews")
});
```

To load the script yourself, set `loader: false` and put `{% gradesReviewsScript %}` once near the end of your layout.
A page that already loads `https://app.grades.com/embed/widget.js` never gets a second copy.

## Privacy and security

The plugin needs no API key. A widget id or a publishable key only reads public reviews. Values are escaped before
they are printed, and only `data-` attributes are ever written. The visitor's browser loads the widget from
app.grades.com; if your site uses a Content-Security-Policy, allow `script-src https://app.grades.com` and
`frame-src https://app.grades.com`.

## Tests

```sh
npm install
npm test
```

The tests check the exact markup for every case and run a real Eleventy build of a small Nunjucks and Liquid site.

## Support

- Integrations: [grades.com/integrations](https://www.grades.com/integrations)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/eleventy-plugin-grades-reviews/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
