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
  Lock,
  LogIn,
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
  const { firestore, auth, user, isUserLoading } = useFirebase();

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

  // Authenticated collections: ONLY fetch if user is present to avoid permission errors
  const { data: requests, isLoading: isRequestsLoading } = useCollection(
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
    { id: 'estimates', label: 'Estimate Requests', icon: FileText },
    { id: 'users', label: 'Users', icon: Users },
  ];

  const handleSignIn = () => {
    if (auth) {
      initiateAnonymousSignIn(auth);
    }
  };

  // If we are still checking the auth state, show a loading skeleton
  if (isUserLoading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
      </div>
    );
  }

  // If user is not logged in, prompt for sign-in or show restricted view
  if (!user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center min-h-screen">
        <div className="bg-primary/5 p-12 rounded-2xl max-w-md w-full border border-primary/10 shadow-2xl">
          <Lock className="w-16 h-16 text-accent mx-auto mb-6" />
          <h2 className="text-3xl font-bold font-headline text-primary mb-4">Admin Access Only</h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Please sign in to access the management dashboard and view secure business data.
          </p>
          <div className="flex flex-col gap-4">
            <Button className="w-full h-12 text-lg font-headline" onClick={handleSignIn}>
              <LogIn className="mr-2 h-5 w-5" />
              Sign In as Admin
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
            <h2 className="text-lg font-bold font-headline tracking-tight text-white">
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
          <Button variant="outline" className="w-full justify-start border-white/20 text-white hover:bg-white/10" asChild>
            <Link href="/">Back to Site</Link>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col bg-background">
        <header className="flex h-16 items-center gap-4 border-b bg-card px-8">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-2xl font-bold font-headline capitalize text-primary">
            {activeTab.replace('_', ' ')}
          </h1>
        </header>
        <main className="flex flex-1 flex-col gap-8 p-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Total Services
                  </CardTitle>
                  <Building className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{services?.length ?? 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Active service categories</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Portfolio Projects
                  </CardTitle>
                  <GalleryVertical className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{projects?.length ?? 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Completed architectural works</p>
                </CardContent>
              </Card>
               <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Roadmap Steps
                  </CardTitle>
                  <ClipboardList className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{roadmapSteps?.length ?? 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Steps in Plot-to-Keys process</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Client Reviews</CardTitle>
                  <MessageSquare className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{reviews?.length ?? 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Verified client testimonials</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Estimate Requests
                  </CardTitle>
                  <FileText className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {isRequestsLoading ? <Skeleton className="h-8 w-12" /> : (requests?.length ?? 0)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Pending quote inquiries</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Active Users</CardTitle>
                  <Users className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{usersCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Users with site interaction</p>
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
