import api from "@/lib/axios";

export async function fetchPermissions({ accountId, branchId, userId }, token) {
  const response = await api.get(
    `/sme/ActivityPermission/GetActivityForCheck?AccountId=${accountId}&BranchId=${branchId}&UserId=${userId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const permissions = response.data;
  localStorage.setItem("ibos_permissions", JSON.stringify(permissions));
  return permissions;
}

export function getStoredPermissions() {
  try {
    const raw = localStorage.getItem("ibos_permissions");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
