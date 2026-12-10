import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminApi } from '../data/adminApi'

export function useAdminMe() {
  return useQuery({ queryKey: ['admin', 'me'], queryFn: adminApi.me, retry: false, staleTime: 60 * 1000 })
}

/** Runs an admin write, shows a toast, and refreshes the public data it touched. */
export function useAdminMutation(mutationFn, { invalidate = [], success = 'Saved' } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      invalidate.forEach((queryKey) => queryClient.invalidateQueries({ queryKey: [queryKey] }))
      if (success) toast.success(success)
    },
    onError: (error) => toast.error(error.message),
  })
}
