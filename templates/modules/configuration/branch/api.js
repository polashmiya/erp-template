import api from '@/lib/axios'

export async function fetchBranchList({ accountId, branchId, pageNo, pageSize, search = '' }) {
  const res = await api.get('/sme/ManageriumSaasService/BranchLanding', {
    params: {
      accountId,
      branchId,
      pageNo,
      pageSize,
      Description: search,
      ViewOrder: 'desc',
    },
  })
  return res.data
}

export async function fetchBranchById({ accountId, branchId, accountName = '' }) {
  const res = await api.get('/sme/ManageriumSaasService/GetSaasBranchById', {
    params: { accountId, branchId, Description: accountName },
  })
  return res.data
}

export async function saveBranch(payload) {
  const res = await api.put('/sme/ManageriumSaasService/EditSaasBranch', payload)
  return res.data
}
