const EStyleId = 'fieldline-styles'

export const EFieldlineCss = `
field-line {
  display: block;
  position: relative;
  box-sizing: border-box;
  color: var(--fl-field-fg, #1c1915);
  font: inherit;
}
field-line .fl-editor {
  box-sizing: border-box;
  min-height: var(--fl-min-height, 2.75rem);
  padding: 0.55rem 0.7rem;
  border: 1.5px solid var(--fl-field-border, #e3dcd0);
  border-radius: var(--fl-field-radius, 12px);
  background: var(--fl-field-bg, #fffcf7);
  color: inherit;
  caret-color: var(--fl-caret, #1f7a4d);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  outline: none;
  cursor: text;
}
field-line[mode="input"] .fl-editor {
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
}
field-line .fl-editor:focus {
  border-color: var(--fl-caret, #1f7a4d);
  box-shadow: 0 0 0 3px var(--fl-focus, rgb(31 122 77 / 0.18));
}
field-line .fl-editor.is-empty::before {
  content: attr(data-placeholder);
  color: var(--fl-placeholder, #6d655c);
  pointer-events: none;
}
field-chip {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  margin: 0 0.12rem;
  max-width: 100%;
  user-select: none;
  cursor: grab;
  touch-action: none;
}
field-chip[source] {
  margin: 0;
}
.fl-chip-view {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  max-width: 100%;
  padding: 0 0.04rem 0 0.38rem;
  border: 1.5px solid var(--fl-chip-border, #1f7a4d);
  border-radius: var(--fl-chip-radius, 999px);
  background: var(--fl-chip-bg, #e5f3eb);
  color: var(--fl-chip-fg, #1f7a4d);
  font-weight: 600;
  font-size: 0.875em;
  line-height: 1.25;
  white-space: nowrap;
}
field-chip[source] .fl-chip-view {
  min-height: 2.25rem;
  padding: 0 0.9rem;
  border-color: transparent;
  background: var(--fl-palette-bg, #e6e0d4);
  color: var(--fl-palette-fg, #3f3a34);
}
.fl-chip-label {
  overflow: hidden;
  text-overflow: ellipsis;
}
.fl-chip-remove {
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
.fl-chip-remove:hover {
  background: var(--fl-chip-remove-bg, rgb(255 252 247 / 0.8));
}
field-chip.is-origin,
.fl-chip.is-origin {
  opacity: 0.4;
}
.fl-ghost {
  position: fixed;
  z-index: 80;
  padding: 0.35rem 0.75rem;
  border: 1.5px solid transparent;
  border-radius: var(--fl-chip-radius, 999px);
  background: var(--fl-palette-bg, #e6e0d4);
  color: var(--fl-palette-fg, #3f3a34);
  font: inherit;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
  transform: translate(-50%, -130%);
  box-shadow: 0 8px 24px rgb(28 25 21 / 0.12);
}
.fl-ghost.is-armed {
  border-color: var(--fl-chip-border, #1f7a4d);
  background: transparent;
  color: var(--fl-chip-fg, #1f7a4d);
}
field-menu.fl-menu {
  position: fixed;
  z-index: 70;
  box-sizing: border-box;
  min-width: 12rem;
  max-width: min(22rem, calc(100vw - 16px));
  max-height: 16rem;
  margin: 0;
  padding: 0.3rem;
  overflow: auto;
  border: 1px solid var(--fl-menu-border, #e3dcd0);
  border-radius: 12px;
  background: var(--fl-menu-bg, #fffcf7);
  color: var(--fl-menu-fg, #1c1915);
  box-shadow: 0 12px 32px rgb(28 25 21 / 0.12);
}
field-menu.fl-menu:not(.is-open) {
  display: none;
}
.fl-menu-group {
  padding: 0.35rem 0.55rem 0.15rem;
  color: var(--fl-placeholder, #6d655c);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.fl-menu-item {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  justify-content: space-between;
  padding: 0.4rem 0.55rem;
  border-radius: 8px;
  cursor: pointer;
}
.fl-menu-item.is-active {
  background: var(--fl-menu-active, #e5f3eb);
}
.fl-menu-label {
  font-weight: 600;
}
.fl-menu-desc {
  color: var(--fl-placeholder, #6d655c);
  font-size: 0.8rem;
}
.fl-menu-empty {
  padding: 0.45rem 0.55rem;
  color: var(--fl-placeholder, #6d655c);
}
field-line[disabled] {
  opacity: 0.6;
}
@media (prefers-reduced-motion: reduce) {
  field-chip,
  .fl-ghost,
  .fl-menu-item {
    transition: none;
  }
}
`

export function ensureFieldlineStyles(): void {
  if (typeof document === 'undefined') {
    return
  }
  if (document.getElementById(EStyleId)) {
    return
  }
  const style = document.createElement('style')
  style.id = EStyleId
  style.textContent = EFieldlineCss
  document.head.append(style)
}
