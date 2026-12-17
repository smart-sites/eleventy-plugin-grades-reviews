'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const plugin = require('..');

const { renderWidget, renderLoader, addLoader, LOADER_URL } = plugin;
const LOADER = '<script src="https://app.grades.com/embed/widget.js" defer></script>';

test('a saved widget id prints the keyless saved widget element', () => {
  assert.equal(
    renderWidget('3f2b8c1e-9a47-4d6b-8e21-5c7a0d9b4f10'),
    '<div class="grades-widget" data-grades-widget="saved" data-widget-id="3f2b8c1e-9a47-4d6b-8e21-5c7a0d9b4f10"></div>'
  );
});

test('a gk_ value is a publishable key, carousel by default', () => {
  assert.equal(
    renderWidget('gk_pub_demo'),
    '<div class="grades-widget" data-grades-widget="carousel" data-key="gk_pub_demo"></div>'
  );
  assert.equal(
    renderWidget('gk_pub_demo', 'grid'),
    '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_demo"></div>'
  );
});

test('settings become data attributes, camelCase to kebab-case', () => {
  assert.equal(
    renderWidget('gk_pub_demo', { type: 'carousel', theme: 'dark', showRatingWord: true, count: 6 }),
    '<div class="grades-widget" data-grades-widget="carousel" data-key="gk_pub_demo" data-theme="dark" data-show-rating-word="true" data-count="6"></div>'
  );
  assert.equal(
    renderWidget('abc', { min_rating: 4 }),
    '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc" data-min-rating="4"></div>'
  );
});

test('the rating pill is a span', () => {
  assert.equal(
    renderWidget('gk_pub_demo', 'pill'),
    '<span class="grades-widget" data-grades-widget="pill" data-key="gk_pub_demo"></span>'
  );
});

test('values are escaped and bad names, functions and objects are dropped', () => {
  assert.equal(
    renderWidget('abc', {
      label: '"><script>alert(1)</script>',
      'bad name': 'x',
      onclick: () => 1,
      nested: { a: 1 },
      off: false,
    }),
    '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc" data-label="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;"></div>'
  );
});

test('settings cannot replace the widget type, key or id', () => {
  assert.equal(
    renderWidget('abc', { widgetId: 'evil', grades_widget: 'x' }),
    '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc"></div>'
  );
});

test('nothing to show is an error, not an empty element', () => {
  assert.throws(() => renderWidget(''), /saved widget id/);
  assert.throws(() => renderWidget(undefined), /saved widget id/);
  assert.throws(() => renderWidget('a b'), /widget/);
  assert.throws(() => renderWidget('abc', 'Bad1'), /widget type/);
});

test('the loader is the Grades.com script, deferred', () => {
  assert.equal(LOADER_URL, 'https://app.grades.com/embed/widget.js');
  assert.equal(renderLoader(), LOADER);
});

test('addLoader adds the loader once, before </body>, only with a widget', () => {
  const widget = renderWidget('abc');
  const page = '<html><body>' + widget + widget + '</body></html>';
  assert.equal(addLoader(page), '<html><body>' + widget + widget + LOADER + '\n</body></html>');
  assert.equal(addLoader('<html><body><p>x</p></body></html>'), '<html><body><p>x</p></body></html>');
  const withLoader = '<html><body>' + widget + '<script defer src="' + LOADER_URL + '"></script></body></html>';
  assert.equal(addLoader(withLoader), withLoader);
  assert.equal(addLoader(widget), widget);
});

test('the plugin registers both shortcodes and the transform', () => {
  const calls = { shortcodes: [], transforms: [] };
  const eleventyConfig = {
    addShortcode: (name, fn) => calls.shortcodes.push([name, fn]),
    addTransform: (name, fn) => calls.transforms.push([name, fn]),
  };
  plugin(eleventyConfig);
  assert.deepEqual(calls.shortcodes.map((c) => c[0]), ['gradesReviews', 'gradesReviewsScript']);
  assert.deepEqual(calls.transforms.map((c) => c[0]), ['grades-reviews-loader']);

  const off = { shortcodes: [], transforms: [] };
  plugin({ addShortcode: (n) => off.shortcodes.push(n), addTransform: (n) => off.transforms.push(n) }, { loader: false, shortcode: 'grades' });
  assert.deepEqual(off.shortcodes, ['grades', 'gradesScript']);
  assert.deepEqual(off.transforms, []);
});

test('a real Eleventy build prints the widgets and one loader per page', async () => {
  const { default: Eleventy } = await import('@11ty/eleventy');
  const elev = new Eleventy(path.join(__dirname, 'site'), path.join(__dirname, 'site', '_site'), {
    configPath: false,
    config(eleventyConfig) {
      eleventyConfig.addPlugin(plugin);
    },
  });
  const results = await elev.toJSON();
  const byUrl = Object.fromEntries(results.map((r) => [r.url, r.content]));

  const index = byUrl['/'];
  assert.ok(index.includes('<div class="grades-widget" data-grades-widget="saved" data-widget-id="3f2b8c1e-9a47-4d6b-8e21-5c7a0d9b4f10"></div>'));
  assert.ok(index.includes('<span class="grades-widget" data-grades-widget="pill" data-key="gk_pub_demo"></span>'));
  assert.ok(index.includes('<div class="grades-widget" data-grades-widget="carousel" data-key="gk_pub_demo" data-theme="dark" data-show-rating-word="true"></div>'));
  assert.equal(index.split(LOADER_URL).length - 1, 1);
  assert.ok(index.trimEnd().endsWith(LOADER + '\n</body>\n</html>'));

  assert.ok(byUrl['/liquid/'].includes('<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_demo"></div>'));
  assert.equal(byUrl['/liquid/'].split(LOADER_URL).length - 1, 1);

  // A loader the author placed with the second shortcode is not added again.
  assert.equal(byUrl['/manual/'].split(LOADER_URL).length - 1, 1);

  // Pages without a widget and non-HTML output are left alone.
  assert.ok(!byUrl['/plain/'].includes('widget.js'));
  assert.ok(!byUrl['/fragment.txt'].includes('widget.js'));
  assert.equal(byUrl['/fragment.txt'].trim(), '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>');
});
