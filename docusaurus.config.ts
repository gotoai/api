import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const config: Config = {
  title: "GotoAI API",
  tagline: "日本国内で処理する OpenAI 互換の埋め込み API",
  favicon: "img/favicon.ico",

  // The Pages workflow sets SITE_URL and TARGET_PATH from the repository's Pages
  // settings: https://gotoai.github.io + /api/ without a custom domain, the
  // custom domain + / with one. The defaults are for the custom domain; change
  // them (and static/CNAME) if the hostname changes.
  url: process.env.SITE_URL || "https://docs.api.gotoai.com",
  baseUrl: process.env.TARGET_PATH || "/",

  organizationName: "gotoai",
  projectName: "api",

  onBrokenLinks: "throw",
  markdown: {
    hooks: { onBrokenMarkdownLinks: "warn" },
  },

  // Japanese is the default locale and is served without a URL prefix;
  // English lives under /en/. Locale codes must be hyphenated tags (Intl.Locale
  // rejects underscores); `path` names the folder under docs/current/i18n.
  // See SETUP-REPO.md for the folder layout.
  i18n: {
    defaultLocale: "ja",
    locales: ["ja", "en"],
    path: "docs/current/i18n",
    localeConfigs: {
      ja: { label: "日本語", htmlLang: "ja-JP", path: "ja_jp" },
      en: { label: "English", htmlLang: "en-US", path: "en_us" },
    },
  },

  presets: [
    [
      "classic",
      {
        docs: {
          path: "docs/current/main",
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
          showLastUpdateTime: true,
        },
        blog: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      // The logo links to the company site; "GotoAI API" is a separate item so
      // that it links to the docs home instead.
      logo: {
        alt: "GotoAI",
        src: "img/gotoai-logo.png",
        srcDark: "img/gotoai-logo-white.png",
        href: "https://gotoai.com/",
        target: "_blank",
        width: 128,
        height: 32,
      },
      items: [
        { to: "/", label: "GotoAI API", position: "left", className: "navbar__product-title" },
        {
          type: "docSidebar",
          sidebarId: "docs",
          position: "left",
          label: "ドキュメント",
        },
        { type: "localeDropdown", position: "right" },
        {
          href: "https://my.gotoai.com/",
          label: "マイページ",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "GotoAI API",
          items: [
            { label: "マイページ", href: "https://my.gotoai.com/" },
            { label: "不具合報告・要望", href: "https://github.com/gotoai/api/issues" },
            { label: "GotoAI", href: "https://gotoai.com/" },
          ],
        },
      ],
      // The English version lives in
      // docs/current/i18n/en_us/docusaurus-theme-classic/footer.json.
      copyright: `Copyright © ${new Date().getFullYear()} <a href="https://gotoai.com/">GotoAI株式会社</a>`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["bash", "json"],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
