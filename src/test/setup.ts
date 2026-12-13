import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

class MockMediaQueryList implements MediaQueryList {
  matches = false
  media: string
  onchange: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null = null
  private listeners = new Set<(event: MediaQueryListEvent) => void>()

  constructor(media: string) {
    this.media = media
  }

  addEventListener(
    _type: 'change',
    listener: EventListenerOrEventListenerObject | null,
  ): void {
    if (typeof listener === 'function') {
      this.listeners.add(listener as (event: MediaQueryListEvent) => void)
    }
  }

  removeEventListener(
    _type: 'change',
    listener: EventListenerOrEventListenerObject | null,
  ): void {
    if (typeof listener === 'function') {
      this.listeners.delete(listener as (event: MediaQueryListEvent) => void)
    }
  }

  addListener(listener: ((event: MediaQueryListEvent) => void) | null): void {
    if (listener) this.listeners.add(listener)
  }

  removeListener(listener: ((event: MediaQueryListEvent) => void) | null): void {
    if (listener) this.listeners.delete(listener)
  }

  dispatchEvent(): boolean {
    return true
  }
}

function installMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => new MockMediaQueryList(query),
  })
}

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  installMatchMedia()
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  if (typeof window.ResizeObserver === 'undefined') {
    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      configurable: true,
      value: MockResizeObserver,
    })
  }
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.removeProperty('color-scheme')
})

afterEach(() => {
  cleanup()
  vi.clearAllTimers()
})
