import React from "react";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/auth/AuthContext";
import { PermissionProvider } from "@/auth/PermissionContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import { router } from "@/router";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 1 },
  },
});

export default function App() {
  return (
    <ThemeProvider storageKey="ibos_theme" defaultTheme="{{DEFAULT_THEME}}">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PermissionProvider>
            <RouterProvider router={router} />
            <Toaster />
          </PermissionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
