import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

/** GitHub contributions for the last year (no year) or for one calendar year. */
export function useContributions(year = null) {
  return useQuery({
    queryKey: year ? ['contributions', year] : ['contributions'],
    queryFn: () => api.getContributions(year),
    placeholderData: keepPreviousData,
  })
}
