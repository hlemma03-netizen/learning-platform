import type { QueryClient } from '@tanstack/react-query'

const USER_SCOPED_QUERY_PREFIXES = ['auth', 'user']

export function clearAuthenticatedQueries(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => {
      const prefix = query.queryKey[0]
      return (
        typeof prefix === 'string' && USER_SCOPED_QUERY_PREFIXES.includes(prefix)
      )
    },
  })
}
