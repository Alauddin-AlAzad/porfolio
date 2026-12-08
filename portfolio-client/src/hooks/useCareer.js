import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useCareer() {
  return useQuery({ queryKey: ['career'], queryFn: api.getCareer })
}
