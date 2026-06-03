import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/hooks/useAuth'
import { useBranchById, useSaveBranch } from './hooks'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const schema = z.object({
  branch: z.string().min(1, 'Branch name is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().min(1, 'Email is required').email('Email is invalid'),
  phone: z.string().min(1, 'Phone is required'),
})

export function BranchForm({ open, onClose, branchId }) {
  const isEdit = Boolean(branchId)
  const { user } = useAuth()
  const defaultBranch = user?.branch?.find((b) => b.isDefault) || user?.branch?.[0]
  const accountId = user?.accountId || defaultBranch?.branchId || 0
  const accountName = user?.accountName || ''

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { branch: '', address: '', email: '', phone: '' },
  })

  const { data: existing, isLoading: loadingData } = useBranchById({
    branchId,
    accountId,
    accountName,
    enabled: isEdit && open,
  })

  useEffect(() => {
    if (!open) {
      form.reset({ branch: '', address: '', email: '', phone: '' })
      return
    }
    if (isEdit && existing) {
      form.reset({
        branch: existing.branchName || '',
        address: existing.address || '',
        email: existing.email || '',
        phone: String(existing.phone || ''),
      })
    }
  }, [open, existing, isEdit])

  const { mutate: save, isPending } = useSaveBranch({
    onSuccess: () => onClose(),
  })

  function onSubmit(values) {
    save({
      accountId,
      branchId: isEdit ? branchId : 0,
      accountName,
      branchName: values.branch,
      email: values.email,
      phone: values.phone,
      address: values.address,
      description: '',
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Branch' : 'Add Branch'}</DialogTitle>
        </DialogHeader>

        {isEdit && loadingData ? (
          <div className="space-y-4 py-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
              <FormField
                control={form.control}
                name="branch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Branch Name <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter branch name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Address <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Email <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter email"
                        disabled={isEdit}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Phone <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="Enter phone number"
                        disabled={isEdit}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Saving...' : isEdit ? 'Update' : 'Save'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
