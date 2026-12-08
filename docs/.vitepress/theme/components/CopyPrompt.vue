<script setup lang="ts">
import { ref } from 'vue'

const copied = ref(false)

const EPrompt = `Add tagging input to this project.

tagging input is an open-source editor for an input or a textarea that holds chips. The package name is fieldline. The editor is the custom element field-line. React, Vue, and Svelte bindings only mount it. Chips are field-chip. The suggestion menu is field-menu.

Ask once, in one message, before you edit:
- Host: vanilla JS, the custom element, React, Vue, or Svelte
- mode: input or textarea
- Trigger character, if they do not want the default @
- Each chip: id, label, and any group, keywords, or description
- Whether a chip may repeat, and a maximum count if they have one

Do not invent chips, labels, or sample sentences they did not give you.

Read https://smartsquad.github.io/fieldline/llms-full.txt before choosing an API. In this repository, also read skills/fieldline/SKILL.md and CONVENTIONS.md.

Install fieldline. react, vue, and svelte are optional peers. Import the binding that matches the host. Pass the chips they named. Leave paste of {{id}} tokens on unless they opt out.

Call command() for inserts, removals, and the menu. Listen for fieldline-input, fieldline-change, and the before-* events when a step must be cancellable. Do not put a second contenteditable around the editor.`

async function copy(): Promise<void> {
  await navigator.clipboard.writeText(EPrompt)
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <div class="fl-prompt">
    <div class="fl-prompt-bar">
      <p>Agent prompt</p>
      <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </div>
    <pre>{{ EPrompt }}</pre>
  </div>
</template>
