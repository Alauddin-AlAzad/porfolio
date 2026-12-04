import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useSocials() {
  return useQuery({ queryKey: ['socials'], queryFn: api.getSocials })
}
