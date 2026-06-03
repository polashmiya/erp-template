import React, { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useBranchList } from './hooks'
import { BranchForm } from './BranchForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PlusIcon, PencilIcon, SearchIcon } from 'lucide-react'

const PAGE_SIZES = [15, 25, 50, 100]

export default function BranchList() {
  const { user } = useAuth()
  const defaultBranch = user?.branch?.find((b) => b.isDefault) || user?.branch?.[0]
  const accountId = user?.accountId || defaultBranch?.branchId || 0
  const branchId = defaultBranch?.branchId || 0

  const [search, setSearch] = useState('')
  const [pageNo, setPageNo] = useState(0)
  const [pageSize, setPageSize] = useState(50)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data, isLoading } = useBranchList({
    accountId,
    branchId,
    pageNo,
    pageSize,
    search,
  })

  const branches = data?.data || []
  const totalCount = data?.totalCount || 0
  const totalPages = Math.ceil(totalCount / pageSize)

  function openCreate() {
    setEditId(null)
    setFormOpen(true)
  }

  function openEdit(id) {
    setEditId(id)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditId(null)
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Branch Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your organization's branches
          </p>
        </div>
        <Button onClick={openCreate}>
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Branch
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search branches..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPageNo(0)
          }}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 text-center">SL</TableHead>
              <TableHead>Branch Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead className="w-20 text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : branches.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground"
                >
                  {search ? `No branches found for "${search}"` : 'No branches found.'}
                </TableCell>
              </TableRow>
            ) : (
              branches.map((branch, index) => (
                <TableRow key={branch.saasBranchId}>
                  <TableCell className="text-center text-muted-foreground">
                    {pageNo * pageSize + index + 1}
                  </TableCell>
                  <TableCell className="font-medium">
                    {branch.branchName || 'N/A'}
                  </TableCell>
                  <TableCell>{branch.address || 'N/A'}</TableCell>
                  <TableCell>{branch.email || 'N/A'}</TableCell>
                  <TableCell>{branch.phone || 'N/A'}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(branch.saasBranchId)}
                      title="Edit branch"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalCount > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPageNo(0)
              }}
              className="border rounded px-2 py-1 bg-background text-foreground text-sm"
            >
              {PAGE_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <span>
              {pageNo * pageSize + 1}–{Math.min((pageNo + 1) * pageSize, totalCount)} of{' '}
              {totalCount}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageNo((p) => p - 1)}
                disabled={pageNo === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageNo((p) => p + 1)}
                disabled={pageNo >= totalPages - 1}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      <BranchForm open={formOpen} onClose={closeForm} branchId={editId} />
    </div>
  )
}
