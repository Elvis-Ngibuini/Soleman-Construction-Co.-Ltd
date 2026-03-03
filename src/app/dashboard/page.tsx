
'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { SidebarProvider } from '@/components/ui/sidebar';

/**
 * The protected entry point for the Admin Management area.
 */
export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <SidebarProvider>
          <AdminDashboard />
        </SidebarProvider>
      </div>
    </ProtectedRoute>
  );
}
