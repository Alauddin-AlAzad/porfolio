import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useSkills() {
  return useQuery({ queryKey: ['skills'], queryFn: api.getSkills })
}
