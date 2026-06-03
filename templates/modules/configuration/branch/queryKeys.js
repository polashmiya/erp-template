export const branchKeys = {
  all: ['branch'],
  lists: () => ['branch', 'list'],
  list: (filters) => ['branch', 'list', filters],
  details: () => ['branch', 'detail'],
  detail: (id) => ['branch', 'detail', id],
}
