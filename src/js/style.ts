const EStyleId = 'tagging-input-styles'

export const ETaggingInputCss = `
tagging-input {
  display: block;
  position: relative;
  box-sizing: border-box;
  color: var(--tagging-field-fg, #1c1915);
  font: inherit;
}
tagging-input .tagging-editor {
  box-sizing: border-box;
  min-height: var(--tagging-min-height, 2.75rem);
  padding: 0.55rem 0.7rem;
  border: 1.5px solid var(--tagging-field-border, #e3dcd0);
  border-radius: var(--tagging-field-radius, 12px);
  background: var(--tagging-field-bg, #fffcf7);
  color: inherit;
  caret-color: var(--tagging-caret, #1f7a4d);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  outline: none;
  cursor: text;
}
tagging-input[mode="input"] .tagging-editor {
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
}
tagging-input .tagging-editor:focus {
  border-color: var(--tagging-caret, #1f7a4d);
  box-shadow: 0 0 0 3px var(--tagging-focus, rgb(31 122 77 / 0.18));
}
tagging-input .tagging-editor.is-empty::before {
  content: attr(data-placeholder);
  color: var(--tagging-placeholder, #6d655c);
  pointer-events: none;
}
tagging-chip {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  margin: 0 0.12rem;
  max-width: 100%;
  user-select: none;
  cursor: grab;
  touch-action: none;
}
tagging-chip[source] {
  margin: 0;
}
.tagging-chip-view {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  max-width: 100%;
  padding: 0 0.04rem 0 0.38rem;
  border: 1.5px solid var(--tagging-chip-border, #1f7a4d);
  border-radius: var(--tagging-chip-radius, 999px);
  background: var(--tagging-chip-bg, #e5f3eb);
  color: var(--tagging-chip-fg, #1f7a4d);
  font-weight: 600;
  font-size: 0.875em;
  line-height: 1.25;
  white-space: nowrap;
}
tagging-chip[source] .tagging-chip-view {
  min-height: 2.25rem;
  padding: 0 0.9rem;
  border-color: transparent;
  background: var(--tagging-palette-bg, #e6e0d4);
  color: var(--tagging-palette-fg, #3f3a34);
}
.tagging-chip-label {
  overflow: hidden;
  text-overflow: ellipsis;
}
.tagging-chip-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.05rem;
  height: 1.05rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.tagging-chip-remove:hover {
  background: var(--tagging-chip-remove-bg, rgb(255 252 247 / 0.8));
}
tagging-chip.is-origin,
.tagging-chip.is-origin {
  opacity: 0.4;
}
.tagging-ghost {
  position: fixed;
  z-index: 80;
  padding: 0.35rem 0.75rem;
  border: 1.5px solid transparent;
  border-radius: var(--tagging-chip-radius, 999px);
  background: var(--tagging-palette-bg, #e6e0d4);
  color: var(--tagging-palette-fg, #3f3a34);
  font: inherit;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
  transform: translate(-50%, -130%);
  box-shadow: 0 8px 24px rgb(28 25 21 / 0.12);
}
.tagging-ghost.is-armed {
  border-color: var(--tagging-chip-border, #1f7a4d);
  background: transparent;
  color: var(--tagging-chip-fg, #1f7a4d);
}
tagging-menu.tagging-menu {
  position: fixed;
  z-index: 70;
  box-sizing: border-box;
  min-width: 12rem;
  max-width: min(22rem, calc(100vw - 16px));
  max-height: 16rem;
  margin: 0;
  padding: 0.3rem;
  overflow: auto;
  border: 1px solid var(--tagging-menu-border, #e3dcd0);
  border-radius: 12px;
  background: var(--tagging-menu-bg, #fffcf7);
  color: var(--tagging-menu-fg, #1c1915);
  box-shadow: 0 12px 32px rgb(28 25 21 / 0.12);
}
tagging-menu.tagging-menu:not(.is-open) {
  display: none;
}
.tagging-menu-group {
  padding: 0.35rem 0.55rem 0.15rem;
  color: var(--tagging-placeholder, #6d655c);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.tagging-menu-item {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  justify-content: space-between;
  padding: 0.4rem 0.55rem;
  border-radius: 8px;
  cursor: pointer;
}
.tagging-menu-item.is-active {
  background: var(--tagging-menu-active, #e5f3eb);
}
.tagging-menu-label {
  font-weight: 600;
}
.tagging-menu-desc {
  color: var(--tagging-placeholder, #6d655c);
  font-size: 0.8rem;
}
.tagging-menu-empty {
  padding: 0.45rem 0.55rem;
  color: var(--tagging-placeholder, #6d655c);
}
tagging-input[disabled] {
  opacity: 0.6;
}
@media (prefers-reduced-motion: reduce) {
  tagging-chip,
  .tagging-ghost,
  .tagging-menu-item {
    transition: none;
  }
}
`

export function ensureTaggingInputStyles(): void {
  if (typeof document === 'undefined') {
    return
  }
  if (document.getElementById(EStyleId)) {
    return
  }
  const style = document.createElement('style')
  style.id = EStyleId
  style.textContent = ETaggingInputCss
  document.head.append(style)
}
