import React, { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { ShellLayout } from "@/shell/ShellLayout";
import { LoginPage } from "@/pages/LoginPage";
import { modules } from "@/module-registry/registry";

function ModuleLoadingFallback() {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

const moduleRoutes = modules.map((mod) => ({
  path: mod.path.replace("/app/", ""),
  element: (
    <Suspense fallback={<ModuleLoadingFallback />}>
      <mod.component />
    </Suspense>
  ),
}));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/app" replace />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <ShellLayout />
      </ProtectedRoute>
    ),
    children: [
      ...moduleRoutes,
      {
        path: "*",
        element: <Navigate to="/app" replace />,
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/app" replace />,
  },
]);
