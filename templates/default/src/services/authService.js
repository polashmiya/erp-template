import axios from "axios";
import api from "@/lib/axios";
import { _zx123_Zx001_45___45_9999_xcdffgggggg_fffff_458955 as encryptStr } from "@/utils/scz";
import { _Ad_xcvbn_df_458_dfg_568_dfghfff_ioo_er_ as decryptStr } from "@/utils/sc";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "{{API_BASE_URL}}";

export async function fetchMenusAndPermissions(userData, token) {
  const defaultBranch =
    userData.branch?.find((b) => b.isDefault) || userData.branch?.[0];
  const accountId = userData.accountId || defaultBranch?.branchId || 0;
  const branchId  = defaultBranch?.branchId || 0;
  const userId    = userData.userId;

  const menuQuery = encryptStr(
    `accountId=${accountId}&branchId=${branchId}&userId=${userId}`
  );
  const permQuery = encryptStr(
    `AccountId=${accountId}&BranchId=${branchId}&UserId=${userId}`
  );

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const [menusResult, permsResult] = await Promise.allSettled([
    axios.get(`${BASE_URL}/sme/Menubar/GetAllMenuNew?${menuQuery}`, { headers }),
    axios.get(`${BASE_URL}/sme/ActivityPermission/GetActivityForCheck?${permQuery}`, { headers }),
  ]);

  let menus = [];
  if (menusResult.status === "fulfilled") {
    try {
      const decoded = decryptStr(menusResult.value.data);
      menus = Array.isArray(decoded)
        ? decoded
        : decoded?.menuList || decoded?.data || [];
    } catch {
      menus = [];
    }
  }

  let permissions = null;
  if (permsResult.status === "fulfilled") {
    try {
      permissions = decryptStr(permsResult.value.data);
    } catch {
      permissions = null;
    }
  }

  localStorage.setItem("ibos_menus", JSON.stringify(menus));
  if (permissions) {
    localStorage.setItem("ibos_permissions", JSON.stringify(permissions));
  }

  return {
    menus,
    permissions,
    menusError: menusResult.status === "rejected" ? "Failed to load menu." : null,
  };
}

export async function login(username, password) {
  const loginRes = await api.post("/identity/LogIn/UserLogIn", {
    userName: username,
    password,
  });

  const userData = loginRes.data;
  const token = userData.auth?.token || "";

  localStorage.setItem("ibos_user", JSON.stringify(userData));
  localStorage.setItem("ibos_token", token);
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  const { menus, menusError } = await fetchMenusAndPermissions(userData, token);

  return { userData, token, menus, menusError };
}

export function logout() {
  localStorage.removeItem("ibos_user");
  localStorage.removeItem("ibos_token");
  localStorage.removeItem("ibos_menus");
  localStorage.removeItem("ibos_permissions");
  delete api.defaults.headers.common["Authorization"];
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("ibos_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem("ibos_token");
}

export function initAxiosToken() {
  const token = getStoredToken();
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
}
