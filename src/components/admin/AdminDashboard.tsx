'use client';

import { useMemo, useState } from 'react';
import {
  useCollection,
  useFirebase,
  useMemoFirebase,
  initiateAnonymousSignIn,
} from '@/firebase';
import { collection, collectionGroup } from 'firebase/firestore';
import ReviewManagement from '@/components/admin/ReviewManagement';
import ServiceManagement from '@/components/admin/ServiceManagement';
import EstimateRequestManagement from '@/components/admin/EstimateRequestManagement';
import MessageManagement from '@/components/admin/MessageManagement';
import UserManagement from '@/components/admin/UserManagement';
import ProjectManagement from '@/components/admin/ProjectManagement';
import RoadmapManagement from '@/components/admin/RoadmapManagement';
import HomepageManagement from '@/components/admin/HomepageManagement';
import AdminManagement from '@/components/admin/AdminManagement';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Building,
  Users,
  GalleryVertical,
  Building2,
  ClipboardList,
  Home,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import AdminProfile from './AdminProfile';
import { Skeleton } from '../ui/skeleton';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { firestore, auth, user, admin, isUserLoading } = useFirebase();

  // Data fetching for summary cards
  const { data: services } = useCollection(
    useMemoFirebase(
      () => (firestore ? collection(firestore, 'services') : null),
      [firestore]
    )
  );
  const { data: projects } = useCollection(
    useMemoFirebase(
      () => (firestore ? collection(firestore, 'projects') : null),
      [firestore]
    )
  );
  const { data: reviews } = useCollection(
    useMemoFirebase(
      () => (firestore ? collection(firestore, 'reviews') : null),
      [firestore]
    )
  );
  const { data: messages } = useCollection(
    useMemoFirebase(
      () => (firestore ? collection(firestore, 'contact_messages') : null),
      [firestore]
    )
  );

  // Authenticated collections: ONLY fetch if user is present to avoid permission errors
  const { data: requests } = useCollection(
    useMemoFirebase(
      () => (firestore && user ? collectionGroup(firestore, 'estimate_requests') : null),
      [firestore, user]
    )
  );
  
  const usersCount = useMemo(() => {
    if (!reviews && !requests) return 0;
    const userIds = new Set<string>();
    (reviews || []).forEach((r) => userIds.add(r.userId));
    (requests || []).forEach((r) => userIds.add(r.userId));
    return userIds.size;
  }, [reviews, requests]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'homepage', label: 'Homepage', icon: Home },
    { id: 'services', label: 'Services', icon: Building },
    { id: 'projects', label: 'Projects', icon: GalleryVertical },
    { id: 'roadmap', label: 'Roadmap', icon: ClipboardList },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'messages', label: 'Inquiries', icon: Mail },
    { id: 'estimates', label: 'Estimates', icon: FileText },
    { id: 'users', label: 'Client Base', icon: Users },
    { id: 'staff', label: 'Staff Management', icon: ShieldCheck },
  ];

  const handleSignIn = () => {
    if (auth) {
      initiateAnonymousSignIn(auth);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center min-h-screen">
        <div className="bg-primary/5 p-12 rounded-2xl max-w-md w-full border border-primary/10 shadow-2xl">
          <Lock className="w-16 h-16 text-accent mx-auto mb-6" />
          <h2 className="text-3xl font-bold font-headline text-primary mb-4">Admin Access Only</h2>
          <p className="text-muted-foreground mb-8 text-lg">Please sign in to access the management dashboard and view secure business data.</p>
          <div className="flex flex-col gap-4">
            <Button className="w-full h-12 text-lg font-headline" onClick={handleSignIn}>
              <LogIn className="mr-2 h-5 w-5" /> Sign In as Admin
            </Button>
            <Button variant="outline" className="w-full h-12" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <Building2 className="w-6 h-6 text-accent" />
            <h2 className="text-lg font-bold font-headline text-white">Soleman Admin</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActiveTab(item.id)}
                  isActive={activeTab === item.id}
                  className="py-6 px-4"
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-4 bg-primary/20">
          <AdminProfile />
          <Separator className="my-4 bg-white/10" />
          <Button variant="outline" className="w-full border-white/20 text-white" asChild>
            <Link href="/">Live Site</Link>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col bg-background">
        <header className="flex h-16 items-center border-b bg-card px-8">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-2xl font-bold font-headline capitalize">{activeTab}</h1>
        </header>
        <main className="flex flex-1 flex-col gap-8 p-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Services</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{services?.length ?? 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Projects</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{projects?.length ?? 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Inquiries</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{messages?.length ?? 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Estimates</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{requests?.length ?? 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Reviews</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{reviews?.length ?? 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-sm font-bold uppercase">Active Clients</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold">{usersCount}</div></CardContent></Card>
            </div>
          )}
          {activeTab === 'homepage' && <HomepageManagement />}
          {activeTab === 'services' && <ServiceManagement />}
          {activeTab === 'projects' && <ProjectManagement />}
          {activeTab === 'roadmap' && <RoadmapManagement />}
          {activeTab === 'reviews' && <ReviewManagement />}
          {activeTab === 'messages' && <MessageManagement />}
          {activeTab === 'estimates' && <EstimateRequestManagement />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'staff' && <AdminManagement />}
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
