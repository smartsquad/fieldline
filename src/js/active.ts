let active: HTMLElement | null = null

export function setActiveField(element: HTMLElement | null): void {
  active = element
}

export function getActiveField(): HTMLElement | null {
  if (active?.isConnected) {
    return active
  }
  active = null
  return null
}
