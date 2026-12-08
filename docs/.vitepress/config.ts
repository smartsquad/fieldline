import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import llmstxt, { copyOrDownloadAsMarkdownButtons } from 'vitepress-plugin-llms'
import { version } from '../../package.json'

const ESiteOrigin = 'https://smartsquad.github.io'
const EBase = '/tagging-input/'
const ESiteDescription =
  'Open-source editor for inputs and textareas that hold chips: drag one in, or type @ and pick from the menu.'
const EOgImage = `${ESiteOrigin}${EBase}og.png`
const ESrc = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

function pageCanonicalUrl(relativePath: string): string {
  const path = relativePath.replace(/index\.md$/, '').replace(/\.md$/, '.html')
  return `${ESiteOrigin}${EBase}${path}`
}

export default defineConfig({
  lang: 'en-US',
  title: 'Tagging Input',
  description: ESiteDescription,
  base: EBase,
  outDir: '.vitepress/dist',
  cacheDir: '.vitepress/cache',
  cleanUrls: false,
  lastUpdated: false,
  appearance: true,
  sitemap: {
    hostname: `${ESiteOrigin}${EBase}`,
  },
  transformPageData(pageData) {
    const url = pageCanonicalUrl(pageData.relativePath)
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
    )
  },
  head: [
    ['link', { rel: 'icon', href: `${EBase}favicon.svg`, type: 'image/svg+xml' }],
    ['link', { rel: 'manifest', href: `${EBase}site.webmanifest` }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['meta', { name: 'theme-color', content: '#f3efe6', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#211e1a', media: '(prefers-color-scheme: dark)' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Tagging Input' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],
    ['meta', { property: 'og:title', content: 'Tagging Input' }],
    ['meta', { property: 'og:description', content: ESiteDescription }],
    ['meta', { property: 'og:image', content: EOgImage }],
    ['meta', { property: 'og:image:alt', content: ESiteDescription }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:site', content: '@massimodeluisa' }],
    ['meta', { name: 'twitter:title', content: 'Tagging Input' }],
    ['meta', { name: 'twitter:description', content: ESiteDescription }],
    ['meta', { name: 'twitter:image', content: EOgImage }],
    ['meta', { name: 'twitter:image:alt', content: ESiteDescription }],
  ],
  markdown: {
    config(md) {
      md.use(groupIconMdPlugin)
      md.use(copyOrDownloadAsMarkdownButtons)
    },
  },
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'Tagging Input',
    nav: [
      { text: 'Guide', link: '/guide/' },
      {
        text: 'Frameworks',
        items: [
          { text: 'Overview', link: '/frameworks/' },
          { text: 'React', link: '/frameworks/react' },
          { text: 'Vue', link: '/frameworks/vue' },
          { text: 'Svelte', link: '/frameworks/svelte' },
          { text: 'JavaScript', link: '/frameworks/javascript' },
          { text: 'Custom element', link: '/frameworks/element' },
        ],
      },
      { text: 'API', link: '/api' },
      { text: 'Agents', link: '/agents' },
      {
        text: `v${version}`,
        items: [
          { text: 'Changelog', link: 'https://github.com/smartsquad/tagging-input/blob/main/CHANGELOG.md' },
          { text: 'npm', link: 'https://www.npmjs.com/package/tagging-input' },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Start',
        items: [
          { text: 'What it is', link: '/' },
          { text: 'Install', link: '/guide/' },
          { text: 'Chips', link: '/guide/chips' },
          { text: 'Drag and drop', link: '/guide/drag' },
          { text: 'Menu', link: '/guide/menu' },
        ],
      },
      {
        text: 'Control',
        items: [
          { text: 'Commands', link: '/guide/commands' },
          { text: 'Events', link: '/guide/events' },
          { text: 'Customize', link: '/guide/customize' },
          { text: 'Forms', link: '/guide/forms' },
        ],
      },
      {
        text: 'Frameworks',
        items: [
          { text: 'Overview', link: '/frameworks/' },
          { text: 'React', link: '/frameworks/react' },
          { text: 'Vue', link: '/frameworks/vue' },
          { text: 'Svelte', link: '/frameworks/svelte' },
          { text: 'JavaScript', link: '/frameworks/javascript' },
          { text: 'Custom element', link: '/frameworks/element' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'API', link: '/api' },
          { text: 'Examples', link: '/examples' },
          { text: 'Agents', link: '/agents' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/smartsquad/tagging-input' }],
    editLink: {
      pattern: 'https://github.com/smartsquad/tagging-input/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
    search: { provider: 'local' },
    footer: {
      message: 'Implemented by Massimo De Luisa',
      copyright: '© 2026 Smart Squad Srl. MIT License. The editor lives in src/js.',
    },
    outline: { level: [2, 3] },
  },
  vite: {
    plugins: [
      groupIconVitePlugin({
        customIcon: {
          bun: 'logos:bun',
          svelte: 'logos:svelte-icon',
        },
      }),
      llmstxt({
        title: 'Tagging Input',
        description: ESiteDescription,
        domain: 'https://smartsquad.github.io',
      }),
    ],
    resolve: {
      alias: {
        vue: ESrc('../../node_modules/vue'),
      },
      dedupe: ['vue'],
    },
    ssr: {
      noExternal: ['vitepress-plugin-llms'],
    },
  },
})
