# CLAUDE.md — Koopax-OpenFormat.github.io

The public Open Format (מבנה אחיד) site: a Vite + React app in `koopax-openformat/`, published to GitHub
Pages by `.github/workflows/deploy.yml` on every push to `main`. The repository is public, so that
workflow runs on free standard runners and does not spend the Koopax Actions allowance. The old
`npm run deploy` (gh-pages branch) is not how the site is published any more.

## Merging

No pull requests (owner's standing rule for Koopax repos, 2026-11-29): work on a branch, push, prove it,
then `git merge --no-ff` into `main` and push — that push publishes the site. Never merge what you could
not build. Do not dispatch the workflow by hand.

Proof before every merge, in `koopax-openformat/`: `npm ci` and `npm run build`. `npm run lint` is
advisory (it already reports errors on `main`).

## Dependencies and security

- Before every merge, run `npm run audit:deps` in `koopax-openformat/` (`npm audit --audit-level=high`).
  Do not merge with a new critical or high vulnerability that has a fixed version.
- Next.js is not used here; if it ever is: on 16.x follow the latest 16.5.x patch, on 15.x the 15.5.x
  backport.
- A weekly scheduled Claude task sweeps every Koopax repo by these same rules. Do not add a GitHub Actions
  schedule for it — Actions minutes are for releases only.
- Majors are done one at a time, each proven by build + tests.
- Excel export uses `exceljs` (replaced `xlsx`/SheetJS in 2026-12: high advisories, no fix on npm), through
  `koopax-openformat/src/lib/xlsxWriter.js` only. It mirrors SheetJS `json_to_sheet` (header = keys in order
  of first appearance, `wch` widths via SheetJS's conversion); keep exports going through it. It is imported
  lazily and Vite resolves the package's `browser` build (`dist/exceljs.min.js`), loaded only on export.
- Known and accepted: moderate advisories in `exceljs`'s own dependencies (`uuid`, `glob` via `archiver`);
  no fixed `exceljs` release, `npm audit fix --force` would downgrade it to 3.x. Not high, so not blocking.
