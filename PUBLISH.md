# Publishing eleventy-plugin-grades-reviews

npm trusted publishing (no stored token, with provenance) can only be attached to a package that already exists,
so the first release is manual. Everything after that is a tag push.

## One time

1. Check out the repo at the commit to release and run the tests:
   ```sh
   npm ci && npm test
   npm pack --dry-run        # should list only index.js, index.d.ts, README.md, LICENSE, package.json
   ```
2. Sign in and publish the first version by hand (security key):
   ```sh
   npm login
   npm publish --access public
   ```
   The name is unscoped because ownership of the `@grades` npm scope could not be confirmed on 2026-12-17.
3. On npmjs.com open the package > Settings > Trusted Publisher > GitHub Actions, and enter:
   - Organization or user: `smart-sites`
   - Repository: `eleventy-plugin-grades-reviews`
   - Workflow filename: `publish.yml`
   - Environment name: `npm`
4. In the GitHub repo create an environment named `npm` (Settings > Environments). No secrets are needed.
5. Optional but recommended: in the package's Settings > Publishing access choose "Require two-factor
   authentication and disallow tokens".

## Every later release

```sh
npm version patch        # or minor / major; this commits and creates the vX.Y.Z tag
git push --follow-tags
```

The `Publish` workflow checks the tag matches `package.json`, runs the tests and publishes with provenance.

## Eleventy community plugins list

Only after the package is on npm, open the prepared pull request (adds `src/_data/plugins/eleventy-plugin-grades-reviews.json` to 11ty/docs):

```sh
gh pr create --repo 11ty/docs --head mikemelen:add-eleventy-plugin-grades-reviews --base main --title "Add eleventy-plugin-grades-reviews to community plugins" --body-file docs/11ty-website-pr.md
```

The branch is already pushed to the mikemelen fork. The PR body text is in `docs/11ty-website-pr.md` in this repo. The listing needs only the npm name, an author and a description; there is no keyword rule.
