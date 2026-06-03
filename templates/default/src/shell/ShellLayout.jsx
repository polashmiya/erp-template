import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Boxes } from "lucide-react";
import { Topbar } from "./Topbar";
import { Sidebar } from "./Sidebar";
import { modules } from "@/module-registry/registry";

function EmptyState() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-4 text-center max-w-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Boxes className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Welcome to iBOS ERP</h2>
          <p className="text-muted-foreground text-sm">No modules installed yet.</p>
        </div>
        <div className="rounded-lg border bg-muted/40 px-4 py-3 text-left w-full">
          <p className="text-xs font-semibold text-muted-foreground mb-2">To add a module:</p>
          <code className="text-xs text-foreground leading-relaxed">
            {"// src/module-registry/registry.js"}<br />
            {"export const modules = ["}<br />
            {"  {"}<br />
            {"    name: 'MyModule',"}<br />
            {"    path: '/app/my-module',"}<br />
            {"    menuId: 'menu_001',"}<br />
            {"    icon: 'LayoutDashboard',"}<br />
            {"    component: lazy(() => import('...'))"}<br />
            {"  }"}<br />
            {"];"}
          </code>
        </div>
      </div>
    </div>
  );
}

export function ShellLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const isAppRoot = location.pathname === "/app" || location.pathname === "/app/";
  const hasModules = modules.length > 0;
  const showEmpty = isAppRoot && !hasModules;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      <Topbar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((p) => !p)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={sidebarCollapsed} />

        <main className="flex-1 overflow-auto bg-[#EEF2FF]">
          {showEmpty ? <EmptyState /> : <Outlet />}
        </main>
      </div>
    </div>
  );
}
