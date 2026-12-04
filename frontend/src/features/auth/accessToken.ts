export interface AccessTokenStore {
  set: (token: string) => void
  get: () => string | null
  clear: () => void
}

export function createAccessTokenStore(): AccessTokenStore {
  let token: string | null = null

  return {
    set: (nextToken) => {
      token = nextToken
    },
    get: () => token,
    clear: () => {
      token = null
    },
  }
}

export const accessTokenStore = createAccessTokenStore()
