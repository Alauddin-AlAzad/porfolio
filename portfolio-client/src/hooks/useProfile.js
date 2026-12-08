import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: api.getProfile })
}
