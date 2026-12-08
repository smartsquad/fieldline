import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: {
      'core/index': 'src/core/index.ts',
      'js/index': 'src/js/index.ts',
      'utilities/index': 'src/utilities/index.ts',
      'react/index': 'src/react/index.ts',
      'vue/index': 'src/vue/index.ts',
      'svelte/index': 'src/svelte/index.ts',
    },
    format: ['esm'],
    dts: false,
    sourcemap: true,
    clean: true,
    splitting: false,
    treeshake: true,
    external: ['react', 'react/jsx-runtime', 'vue', 'svelte', 'tagging-input'],
    target: 'es2022',
  },
  {
    entry: { 'tagging-input': 'src/js/index.ts' },
    format: ['iife'],
    globalName: 'TaggingInput',
    outDir: 'dist/iife',
    outExtension: () => ({ js: '.global.js' }),
    minify: true,
    sourcemap: true,
    target: 'es2022',
    footer: {
      js: 'if (typeof document !== "undefined" && TaggingInput.defineTaggingInputElements) { TaggingInput.defineTaggingInputElements() }',
    },
  },
])
