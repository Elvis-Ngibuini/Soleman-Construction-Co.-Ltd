import AdminDashboard from '@/components/admin/AdminDashboard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <h1 className="font-headline text-2xl font-bold">Admin Dashboard</h1>
          <Link href="/" className="text-sm font-medium hover:text-accent transition-colors">
            Back to Site
          </Link>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <AdminDashboard />
      </main>
    </div>
  );
}
