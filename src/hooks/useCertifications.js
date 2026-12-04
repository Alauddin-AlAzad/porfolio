import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useCertifications() {
  return useQuery({ queryKey: ['certifications'], queryFn: api.getCertifications })
}
