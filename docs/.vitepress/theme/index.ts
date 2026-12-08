import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CopyOrDownloadAsMarkdownButtons from 'vitepress-plugin-llms/vitepress-components/CopyOrDownloadAsMarkdownButtons.vue'
import 'virtual:group-icons.css'
import './style.css'
import CopyPrompt from './components/CopyPrompt.vue'
import HomeLive from './components/HomeLive.vue'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-info-before': () => h('p', { class: 'hero-eyebrow' }, 'Open source editor'),
      'home-hero-image': () => h(HomeLive, { compact: true }),
    })
  },
  enhanceApp({ app }) {
    app.component('CopyOrDownloadAsMarkdownButtons', CopyOrDownloadAsMarkdownButtons)
    app.component('CopyPrompt', CopyPrompt)
    app.component('HomeLive', HomeLive)
  },
} satisfies Theme
