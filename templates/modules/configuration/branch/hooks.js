import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { fetchBranchList, fetchBranchById, saveBranch } from './api'
import { branchKeys } from './queryKeys'

export function useBranchList({ accountId, branchId, pageNo, pageSize, search }) {
  return useQuery({
    queryKey: branchKeys.list({ accountId, branchId, pageNo, pageSize, search }),
    queryFn: () => fetchBranchList({ accountId, branchId, pageNo, pageSize, search }),
    enabled: Boolean(accountId),
    staleTime: 0,
    placeholderData: (prev) => prev,
  })
}

export function useBranchById({ branchId, accountId, accountName = '', enabled = true }) {
  return useQuery({
    queryKey: branchKeys.detail(branchId),
    queryFn: () => fetchBranchById({ accountId, branchId, accountName }),
    enabled: Boolean(enabled && branchId && accountId),
    select: (data) => ({ ...data, branch: data?.branchName }),
  })
}

export function useSaveBranch({ onSuccess } = {}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: saveBranch,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: branchKeys.lists() })
      toast({
        title: 'Success',
        description: data?.message || data?.Message || 'Branch saved successfully.',
      })
      onSuccess?.()
    },
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          err?.response?.data?.message ||
          err?.response?.data?.Message ||
          'Something went wrong.',
      })
    },
  })
}
