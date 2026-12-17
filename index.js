'use strict';

/**
 * Grades.com reviews for Eleventy.
 *
 *   {% gradesReviews "SAVED_WIDGET_ID" %}
 *   {% gradesReviews "gk_pub_...", "carousel" %}
 *   {% gradesReviews "gk_pub_...", { type: "grid", theme: "dark" } %}
 *
 * The Grades.com loader is added once before </body> on every page that has a widget.
 */

const LOADER_URL = 'https://app.grades.com/embed/widget.js';

const NAME = /^[a-z][a-z0-9-]{0,40}$/;
const TYPE = /^[a-z]{1,30}$/;
const REF = /^[A-Za-z0-9_-]{1,120}$/;

function escape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** showRatingWord or show_rating_word -> show-rating-word */
function attributeName(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase();
}

/**
 * The widget element.
 *
 * @param {string} ref A saved widget id (from my.grades.com > Review Widgets) or a publishable key starting with gk_.
 * @param {string|object} [options] A layout name such as "carousel", or an object: { type, key, widget, ...settings }.
 * @returns {string} One empty element. Throws on an invalid widget.
 */
function renderWidget(ref, options) {
  const settings = typeof options === 'string' ? { type: options } : Object.assign({}, options);

  let widget = settings.widget;
  let key = settings.key;
  const type = settings.type;

  delete settings.widget;
  delete settings.key;
  delete settings.type;

  if (ref !== undefined && ref !== null && ref !== '') {
    if (/^gk_/.test(String(ref))) {
      key = key || String(ref);
    } else {
      widget = widget || String(ref);
    }
  }

  if (!widget && !key) {
    throw new Error('Grades.com reviews: give a saved widget id, as in {% gradesReviews "WIDGET_ID" %}, or a publishable key (gk_pub_...).');
  }

  const layout = type || (widget ? 'saved' : 'carousel');

  if (!TYPE.test(layout)) {
    throw new Error('Grades.com reviews: "' + layout + '" is not a widget type such as "carousel".');
  }

  [['widget', widget], ['key', key]].forEach(function (pair) {
    if (pair[1] !== undefined && !REF.test(String(pair[1]))) {
      throw new Error('Grades.com reviews: the ' + pair[0] + ' "' + pair[1] + '" has characters a widget id or key never has.');
    }
  });

  const attributes = [['grades-widget', layout]];

  if (key) attributes.push(['key', key]);
  if (widget) attributes.push(['widget-id', widget]);

  Object.keys(settings).forEach(function (rawName) {
    const value = settings[rawName];

    if (value === undefined || value === null || value === false || typeof value === 'object' || typeof value === 'function') return;

    const name = attributeName(rawName);
    const text = value === true ? 'true' : String(value);

    if (!NAME.test(name) || text.length > 500) return;
    if (attributes.some(function (existing) { return existing[0] === name; })) return;

    attributes.push([name, text]);
  });

  // The rating pill sits inside a line of text.
  const tag = layout === 'pill' ? 'span' : 'div';
  const data = attributes.map(function (a) { return ' data-' + a[0] + '="' + escape(a[1]) + '"'; }).join('');

  return '<' + tag + ' class="grades-widget"' + data + '></' + tag + '>';
}

/** The loader script tag. */
function renderLoader() {
  return '<script src="' + LOADER_URL + '" defer></script>';
}

/**
 * Adds the loader before </body> once, when the page has a widget and no loader yet.
 *
 * @param {string} html
 */
function addLoader(html) {
  if (!/<(?:div|span) class="grades-widget" data-/.test(html)) return html;

  if (new RegExp('<script\\b[^>]*\\bsrc\\s*=\\s*["\']?' + LOADER_URL.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), 'i').test(html)) {
    return html;
  }

  const position = html.toLowerCase().lastIndexOf('</body>');

  if (position === -1) return html;

  return html.slice(0, position) + renderLoader() + '\n' + html.slice(position);
}

/**
 * The Eleventy plugin.
 *
 * @param {object} eleventyConfig
 * @param {object} [options]
 * @param {boolean} [options.loader=true] Add the Grades.com loader before </body> on pages with a widget.
 *   Set false to load it yourself, for example with {% gradesReviewsScript %}.
 * @param {string} [options.shortcode='gradesReviews'] The shortcode name.
 */
function plugin(eleventyConfig, options) {
  const config = Object.assign({ loader: true, shortcode: 'gradesReviews' }, options);

  eleventyConfig.addShortcode(config.shortcode, renderWidget);
  eleventyConfig.addShortcode(config.shortcode + 'Script', renderLoader);

  if (config.loader !== false) {
    eleventyConfig.addTransform('grades-reviews-loader', function (content) {
      const path = this && this.page && this.page.outputPath;

      return typeof path === 'string' && /\.html?$/i.test(path) ? addLoader(content) : content;
    });
  }
}

module.exports = plugin;
module.exports.renderWidget = renderWidget;
module.exports.renderLoader = renderLoader;
module.exports.addLoader = addLoader;
module.exports.LOADER_URL = LOADER_URL;
