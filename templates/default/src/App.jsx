import React from "react";
import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "@/auth/AuthContext";
import { PermissionProvider } from "@/auth/PermissionContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import { router } from "@/router";

export default function App() {
  return (
    <ThemeProvider storageKey="ibos_theme" defaultTheme="{{DEFAULT_THEME}}">
      <AuthProvider>
        <PermissionProvider>
          <RouterProvider router={router} />
          <Toaster />
        </PermissionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
