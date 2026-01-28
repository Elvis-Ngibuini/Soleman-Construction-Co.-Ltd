import AdminDashboard from '@/components/admin/AdminDashboard';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <SidebarProvider>
        <AdminDashboard />
      </SidebarProvider>
    </div>
  );
}
