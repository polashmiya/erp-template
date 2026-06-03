import api from "@/lib/axios";

export async function fetchMenus({ accountId, branchId, userId }, token) {
  const response = await api.get(
    `/sme/Menubar/GetAllMenuNew?accountId=${accountId}&branchId=${branchId}&userId=${userId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const menus = response.data;
  localStorage.setItem("ibos_menus", JSON.stringify(menus));
  return menus;
}

export function getStoredMenus() {
  try {
    const raw = localStorage.getItem("ibos_menus");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
