import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

// year = null means the last 12 months, like GitHub's profile page.
export function useContributions(year = null) {
  return useQuery({
    queryKey: ['contributions', year ?? 'last'],
    queryFn: async () => {
      const data = await api.getContributions(year)
      return data ?? (year ? api.getContributions(null) : null)
    },
    placeholderData: keepPreviousData,
  })
}
