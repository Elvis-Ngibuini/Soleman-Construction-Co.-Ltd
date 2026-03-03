'use client';

import { useMemo, useState, useEffect } from 'react';
import {
  useCollection,
  useFirebase,
  useMemoFirebase,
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
  CardDescription,
} from '@/components/ui/card';
import {
  LayoutDashboard,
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
  TrendingUp,
  Clock,
  ExternalLink,
  ShieldAlert,
  AlertTriangle,
  Fingerprint,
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
import AdminProfile from './AdminProfile';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { firestore, user, admin, isUserLoading } = useFirebase();

  // Data fetching for summary cards
  const { data: services, error: servicesError } = useCollection(
    useMemoFirebase(
      () => (firestore && admin ? collection(firestore, 'services') : null),
      [firestore, admin]
    )
  );
  const { data: projects, error: projectsError } = useCollection(
    useMemoFirebase(
      () => (firestore && admin ? collection(firestore, 'projects') : null),
      [firestore, admin]
    )
  );
  const { data: messages, error: messagesError } = useCollection(
    useMemoFirebase(
      () => (firestore && admin ? collection(firestore, 'contact_messages') : null),
      [firestore, admin]
    )
  );
  const { data: requests, error: requestsError } = useCollection(
    useMemoFirebase(
      () => (firestore && admin ? collectionGroup(firestore, 'estimate_requests') : null),
      [firestore, admin]
    )
  );
  const { data: reviews, error: reviewsError } = useCollection(
    useMemoFirebase(
      () => (firestore && admin ? collection(firestore, 'reviews') : null),
      [firestore, admin]
    )
  );

  const hasPermissionError = !!(servicesError || projectsError || messagesError || requestsError || reviewsError);

  const usersCount = useMemo(() => {
    if (!reviews && !requests) return 0;
    const userIds = new Set<string>();
    (reviews || []).forEach((r) => userIds.add(r.userId));
    (requests || []).forEach((r) => userIds.add(r.userId));
    return userIds.size;
  }, [reviews, requests]);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'homepage', label: 'Site Content', icon: Home },
    { id: 'services', label: 'Services', icon: Building },
    { id: 'projects', label: 'Portfolio', icon: GalleryVertical },
    { id: 'roadmap', label: 'Roadmap', icon: ClipboardList },
    { id: 'messages', label: 'Inquiries', icon: Mail },
    { id: 'estimates', label: 'Estimates', icon: TrendingUp },
    { id: 'reviews', label: 'Testimonials', icon: MessageSquare },
    { id: 'users', label: 'Client Base', icon: Users },
    { id: 'staff', label: 'Permissions', icon: ShieldCheck },
  ];

  if (isUserLoading) {
    return (
      <div className="flex h-svh w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Building2 className="h-12 w-12 animate-pulse text-accent" />
          <p className="text-sm font-headline tracking-widest text-muted-foreground uppercase">Initialising Console...</p>
        </div>
      </div>
    );
  }

  if (!user || !admin) {
    return (
      <div className="flex h-svh w-full flex-col items-center justify-center p-8 text-center bg-[#0a0c10]">
        <Card className="w-full max-w-md border-white/5 bg-[#161b22] shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
          <CardHeader className="pt-10">
            <div className="mx-auto bg-accent/20 p-4 rounded-full w-fit mb-6">
              <Lock className="w-10 h-10 text-accent" />
            </div>
            <CardTitle className="text-3xl font-bold font-headline text-white">Console Locked</CardTitle>
            <CardDescription className="text-gray-400 text-lg mt-2">
              Unauthorised access detected. Please sign in with staff credentials.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pb-10">
            <Button className="h-12 text-lg font-headline bg-accent hover:bg-accent/90 shadow-lg" asChild>
              <Link href="/login"><LogIn className="mr-2 h-5 w-5" /> Staff Login</Link>
            </Button>
            <Button variant="ghost" className="text-gray-500 hover:text-white" asChild>
              <Link href="/">Back to Website</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-svh w-full overflow-hidden bg-background">
      <Sidebar className="border-r border-sidebar-border shadow-2xl z-50">
        <SidebarHeader className="p-6">
          <Link href="/" className="flex items-center gap-3 group px-2">
            <div className="bg-accent p-2 rounded-lg transition-all group-hover:rotate-[360deg] shadow-lg shadow-accent/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold font-headline tracking-tight text-white leading-none">Soleman</span>
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest mt-1">Console</span>
            </div>
          </Link>
        </SidebarHeader>
        <SidebarContent className="px-4">
          <SidebarMenu className="gap-1">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActiveTab(item.id)}
                  isActive={activeTab === item.id}
                  className={`py-6 px-4 rounded-xl transition-all duration-300 ${
                    activeTab === item.id 
                      ? 'bg-accent/10 text-accent shadow-sm' 
                      : 'hover:bg-sidebar-accent text-sidebar-foreground/70 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 transition-colors ${activeTab === item.id ? 'text-accent' : ''}`} />
                  <span className="font-medium text-sm tracking-tight">{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-4 mt-auto">
          <AdminProfile />
        </SidebarFooter>
      </Sidebar>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 border-b bg-card/50 backdrop-blur-xl flex items-center justify-between px-10 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="md:hidden" />
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold font-headline text-primary capitalize tracking-tight">{activeTab}</h1>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                <Clock className="w-3 h-3" />
                Updated: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" className="hidden lg:flex rounded-full border-primary/10 hover:bg-primary/5 gap-2 px-6" asChild>
               <Link href="/" target="_blank"><ExternalLink className="w-4 h-4" /> Live Site</Link>
            </Button>
            <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20 animate-pulse">
               <div className="h-2 w-2 rounded-full bg-accent" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-muted/20">
          <div className="max-w-7xl mx-auto space-y-10">
            {hasPermissionError && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground p-8 rounded-[2rem] shadow-2xl border-none">
                <div className="flex gap-6">
                  <div className="bg-destructive/20 p-4 rounded-2xl h-fit">
                    <ShieldAlert className="h-8 w-8 text-destructive" />
                  </div>
                  <div className="space-y-4 flex-1">
                    <div>
                      <AlertTitle className="font-headline font-bold text-2xl tracking-tight">Security Engine: Access Denied</AlertTitle>
                      <AlertDescription className="mt-2 text-base opacity-90 leading-relaxed">
                        The Firestore Security layer has blocked one or more data streams. This typically indicates a mismatch between your Auth session and your <strong>Admins</strong> record.
                      </AlertDescription>
                    </div>
                    
                    <div className="bg-black/20 p-6 rounded-2xl space-y-4 border border-white/5">
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-destructive">
                        <Fingerprint className="w-4 h-4" /> Current Session ID (UID)
                      </div>
                      <code className="block bg-black/40 p-3 rounded-lg text-xs font-mono break-all text-white/80 border border-white/5">
                        {user?.uid}
                      </code>
                      <div className="flex flex-col gap-2 text-sm text-white/60">
                         <div className="flex items-center gap-2">
                           <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                           <span>Confirm collection is named exactly <strong>Admins</strong> (Case Sensitive).</span>
                         </div>
                         <div className="flex items-center gap-2">
                           <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                           <span>Ensure the <strong>Document ID</strong> is exactly the UID string above.</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Alert>
            )}

            {activeTab === 'dashboard' && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="border-none shadow-xl shadow-primary/5 bg-white/50 backdrop-blur-sm group hover:scale-[1.02] transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Building className="w-3 h-3 text-accent" /> Portfolio
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold font-headline text-primary">{projects?.length ?? 0}</div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-medium">ARCHITECTURAL WORKS</p>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-primary/5 bg-white/50 backdrop-blur-sm group hover:scale-[1.02] transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Mail className="w-3 h-3 text-accent" /> Inquiries
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold font-headline text-primary">{messages?.length ?? 0}</div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-medium">GENERAL MESSAGES</p>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-primary/5 bg-white/50 backdrop-blur-sm group hover:scale-[1.02] transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <TrendingUp className="w-3 h-3 text-accent" /> Pipeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold font-headline text-primary">{requests?.length ?? 0}</div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-medium">ESTIMATE REQUESTS</p>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-primary/5 bg-white/50 backdrop-blur-sm group hover:scale-[1.02] transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Users className="w-3 h-3 text-accent" /> Audience
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold font-headline text-primary">{usersCount}</div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-medium">UNIQUE CLIENTS</p>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              {activeTab === 'homepage' && <HomepageManagement />}
              {activeTab === 'services' && <ServiceManagement />}
              {activeTab === 'projects' && <ProjectManagement />}
              {activeTab === 'roadmap' && <RoadmapManagement />}
              {activeTab === 'reviews' && <ReviewManagement />}
              {activeTab === 'messages' && <MessageManagement />}
              {activeTab === 'estimates' && (
                requestsError ? (
                  <Card className="border-destructive/20 bg-destructive/5 rounded-3xl p-8">
                    <CardContent className="pt-6 flex flex-col items-center gap-6 text-center">
                      <div className="bg-destructive/10 p-4 rounded-2xl">
                        <AlertTriangle className="h-10 w-10 text-destructive" />
                      </div>
                      <div>
                        <p className="font-headline text-2xl font-bold text-primary mb-2">Data Synchronization Interrupted</p>
                        <p className="text-muted-foreground max-w-lg">The security layer has denied access to estimate requests. This is likely due to the collection group security rules waiting for your Admin record to be correctly formatted in Firestore.</p>
                      </div>
                    </CardContent>
                  </Card>
                ) : <EstimateRequestManagement />
              )}
              {activeTab === 'users' && <UserManagement />}
              {activeTab === 'staff' && <AdminManagement />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;