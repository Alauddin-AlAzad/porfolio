import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useContributions() {
  return useQuery({ queryKey: ['contributions'], queryFn: api.getContributions })
}
