'use client';

import { useMemo, useState } from 'react';
import {
  useCollection,
  useFirebase,
  useMemoFirebase,
} from '@/firebase';
import { collection, query, collectionGroup } from 'firebase/firestore';
import ReviewManagement from '@/components/admin/ReviewManagement';
import ServiceManagement from '@/components/admin/ServiceManagement';
import EstimateRequestManagement from '@/components/admin/EstimateRequestManagement';
import UserManagement from '@/components/admin/UserManagement';
import ProjectManagement from '@/components/admin/ProjectManagement';
import RoadmapManagement from '@/components/admin/RoadmapManagement';
import HomepageManagement from '@/components/admin/HomepageManagement';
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

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { firestore, user } = useFirebase();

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
  const { data: roadmapSteps } = useCollection(
    useMemoFirebase(
      () => (firestore ? collection(firestore, 'roadmap_steps') : null),
      [firestore]
    )
  );
  const { data: requests } = useCollection(
    useMemoFirebase(
      () => (user ? collectionGroup(firestore, 'estimate_requests') : null),
      [firestore, user]
    )
  );
  
  const { data: userReviews } = useCollection(useMemoFirebase(() => (firestore ? query(collection(firestore, 'reviews')) : null), [firestore]));

  const usersCount = useMemo(() => {
    if (!userReviews && !requests) return 0;
    const userIds = new Set<string>();
    (userReviews || []).forEach((r) => userIds.add(r.userId));
    (requests || []).forEach((r) => userIds.add(r.userId));
    return userIds.size;
  }, [userReviews, requests]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'homepage', label: 'Homepage', icon: Home },
    { id: 'services', label: 'Services', icon: Building },
    { id: 'projects', label: 'Projects', icon: GalleryVertical },
    { id: 'roadmap', label: 'Roadmap', icon: ClipboardList },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'estimates', label: 'Estimate Requests', icon: FileText },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-accent" />
            <h2 className="text-lg font-semibold tracking-tight">
              Soleman Admin
            </h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActiveTab(item.id)}
                  isActive={activeTab === item.id}
                  tooltip={item.label}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <AdminProfile />
          <Separator className="my-2" />
          <Button variant="ghost" className="w-full justify-start" asChild>
            <Link href="/">Back to Site</Link>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-6 lg:h-[60px]">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-lg font-semibold capitalize md:text-2xl">
            {activeTab}
          </h1>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
          {activeTab === 'dashboard' && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Services
                  </CardTitle>
                  <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{services?.length ?? 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Projects
                  </CardTitle>
                  <GalleryVertical className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{projects?.length ?? 0}</div>
                </CardContent>
              </Card>
               <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Roadmap Steps
                  </CardTitle>
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{roadmapSteps?.length ?? 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reviews?.length ?? 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Estimate Requests
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{requests?.length ?? 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{usersCount}</div>
                </CardContent>
              </Card>
            </div>
          )}
          {activeTab === 'homepage' && <HomepageManagement />}
          {activeTab === 'services' && <ServiceManagement />}
          {activeTab === 'projects' && <ProjectManagement />}
          {activeTab === 'roadmap' && <RoadmapManagement />}
          {activeTab === 'reviews' && <ReviewManagement />}
          {activeTab === 'estimates' && <EstimateRequestManagement />}
          {activeTab === 'users' && <UserManagement />}
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
