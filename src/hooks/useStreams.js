import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useStreams() {
  return useQuery({ queryKey: ['streams'], queryFn: api.getStreams })
}
