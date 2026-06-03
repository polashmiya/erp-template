import React, { createContext, useMemo } from "react";
import { getStoredPermissions } from "@/services/permissionService";

export const PermissionContext = createContext(null);

export function PermissionProvider({ children }) {
  const permissions = useMemo(() => {
    const stored = getStoredPermissions();
    if (!stored) return new Map();

    const menuList = Array.isArray(stored)
      ? stored
      : stored.menuList || [];

    const map = new Map();
    menuList.forEach((item) => {
      const key = String(item.secondLabelId);
      map.set(key, {
        isCreate: item.isCreate ?? false,
        isView: item.isView ?? false,
        isEdit: item.isEdit ?? false,
        isDelete: item.isDelete ?? false,
        isApprove: item.isApprove ?? false,
        isModuleMaster: item.isModuleMaster ?? false,
      });
    });

    return map;
  }, []);

  function hasPermission(menuId, action) {
    const key = String(menuId);
    const entry = permissions.get(key);
    if (!entry) return false;
    return entry[action] === true;
  }

  return (
    <PermissionContext.Provider value={{ hasPermission, permissions }}>
      {children}
    </PermissionContext.Provider>
  );
}
