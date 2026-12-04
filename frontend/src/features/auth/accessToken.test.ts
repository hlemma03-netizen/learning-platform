import { afterEach, describe, expect, it, vi } from 'vitest'

import { createAccessTokenStore } from './accessToken'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('createAccessTokenStore', () => {
  it('sets, reads, and clears an access token in memory', () => {
    const store = createAccessTokenStore()

    expect(store.get()).toBeNull()
    store.set('access-token')
    expect(store.get()).toBe('access-token')
    store.clear()
    expect(store.get()).toBeNull()
  })

  it('does not persist tokens or log them', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const getItem = vi.spyOn(Storage.prototype, 'getItem')
    const log = vi.spyOn(console, 'log')
    const open = vi.fn()
    vi.stubGlobal('indexedDB', { open })

    const store = createAccessTokenStore()
    store.set('secret-access-token')
    store.get()
    store.clear()

    expect(setItem).not.toHaveBeenCalled()
    expect(getItem).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
    expect(log).not.toHaveBeenCalled()
  })
})
