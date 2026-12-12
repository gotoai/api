# Setting up the GotoAI API docs repository

This repository holds the user documentation for the GotoAI API. It is a
[Docusaurus](https://docusaurus.io/) site, written in Japanese first and
translated to English, and published to GitHub Pages.

This memo is for maintainers: how to run the site locally and how the folders
are laid out. It is not user documentation.

## 1. Prerequisites

| Tool | Why |
| --- | --- |
| Node.js 20 or newer | Runs Docusaurus |
| pnpm 10 or newer | Installs the site's packages |

Install them from <https://nodejs.org> and <https://pnpm.io> (or with Homebrew on
macOS: `brew install node pnpm`). The packages go into `node_modules/` inside the
repository, which is gitignored.

## 2. Clone and install

```bash
git clone https://github.com/gotoai/api.git
cd api
pnpm install
```

Re-run `pnpm install` after pulling a change to `package.json` or `pnpm-lock.yaml`.

pnpm 10+ refuses to run scripts while a dependency's install script is neither
approved nor denied. The decision lives in `pnpm-workspace.yaml` under
`allowBuilds`. If pnpm reports `Ignored build scripts: <package>`, decide with
`pnpm approve-builds '!<package>'` (deny, the usual answer) or
`pnpm approve-builds '<package>'` (allow), and commit `pnpm-workspace.yaml`.

## 3. Run the site locally

```bash
pnpm start                 # Japanese, live reload, http://localhost:3000
pnpm start --locale en     # English, live reload
pnpm build                 # both locales into build/
pnpm serve                 # serve build/ at http://localhost:3000
```

`pnpm start` serves one locale at a time, so the language switcher does nothing
there. Run `pnpm build && pnpm serve` before pushing: it is what GitHub Pages
serves, and the build fails on any broken internal link.

## 4. Folder layout

```
api/
├── docs/current/
│   ├── main/                       Japanese pages (default locale, source of truth)
│   │   ├── quickstart.md           served at /
│   │   ├── overview.md
│   │   ├── guides/                 one folder per sidebar category,
│   │   ├── reference/              each with a _category_.json
│   │   └── account/
│   └── i18n/
│       ├── ja_jp -> ../main        symlink, so both languages sit under i18n/
│       └── en_us/
│           ├── code.json                        theme UI strings
│           ├── docusaurus-theme-classic/        navbar and footer labels
│           └── docusaurus-plugin-content-docs/
│               ├── current.json                 sidebar category labels
│               └── current/quickstart.md        English page
├── src/css/custom.css              theme overrides (Japanese font stack, colours)
├── static/                         copied as-is to the site root (CNAME, images)
├── docusaurus.config.ts            site, locale and theme configuration
├── sidebars.ts                     sidebar, generated from docs/current/main
└── .github/workflows/pages.yml     build and deploy on push to main
```

| Locale | Folder | URL |
| --- | --- | --- |
| Japanese (default) | `docs/current/main/` | `/quickstart` …, served at the root |
| English | `docs/current/i18n/en_us/docusaurus-plugin-content-docs/current/` | `/en/…` |

The locale codes stay `ja` and `en` (Docusaurus rejects underscores in locale
codes); `localeConfigs[..].path` maps them to the `ja_jp` and `en_us` folders.

Edit Japanese pages in `docs/current/main/`. Do not run
`pnpm write-translations --locale ja`: it would write through the `ja_jp`
symlink into `docs/current/main/`.

## 5. Writing and translating pages

1. Write the Japanese page under `docs/current/main/`. Frontmatter sets the
   order and names:

   ```yaml
   ---
   sidebar_position: 2
   title: ページタイトル
   sidebar_label: 短いラベル
   description: 検索エンジン向けの説明
   ---
   ```

   A folder becomes a sidebar category; give it a `_category_.json` with its
   label and position.

2. Copy the page to the same relative path under
   `docs/current/i18n/en_us/docusaurus-plugin-content-docs/current/` and
   translate it, keeping the frontmatter keys.

3. A page missing in English falls back to the Japanese one.

4. After adding a category or changing a navbar or footer label, run
   `pnpm write-translations --locale en` and translate the new entries in the
   JSON files under `docs/current/i18n/en_us/`.

Pages are MDX: a stray `<` in prose breaks the build (write `&lt;` or use
backticks), and raw HTML needs JSX-style attributes.

Code samples must never contain a real API key; use `gtai_...` or
`$GOTOAI_API_KEY`.

## 6. Deploying

`.github/workflows/pages.yml` builds the site on every push to `main` that
touches site files, and publishes it to GitHub Pages. A pull request runs the
same build without publishing, so a broken link fails the check before
merging. To publish by hand: Actions → "Deploy docs to GitHub Pages" →
Run workflow (or `gh workflow run pages.yml`).

One-time setup (needs a repository admin):

1. Repository → Settings → Pages → Source: **GitHub Actions**.
2. DNS: a `CNAME` record for the hostname in `static/CNAME`, pointing to
   `gotoai.github.io`.
3. Settings → Pages → Custom domain: the same hostname. Tick Enforce HTTPS
   once the certificate is issued.

Source must be **GitHub Actions**, not "Deploy from a branch": with a branch as
the source, GitHub also publishes its own Jekyll build of the repository files on
every push, and whichever deployment finishes last is what the site shows.

The workflow reads the site's address from the Pages settings and builds for
it: `https://gotoai.github.io/api/` while no custom domain is set, the custom
domain at `/` once it is. To preview the `/api/` build locally:

```bash
SITE_URL=https://gotoai.github.io TARGET_PATH=/api/ pnpm build && pnpm serve
```

Changing the hostname means editing `url` in `docusaurus.config.ts`,
`static/CNAME`, `static/robots.txt` and the Pages setting.
