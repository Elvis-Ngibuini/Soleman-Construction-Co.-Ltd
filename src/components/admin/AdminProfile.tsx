'use client';

import { useFirebase } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { 
  LogOut, 
  User as UserIcon, 
  Settings, 
  ShieldCheck, 
  ExternalLink, 
  BadgeCheck,
  UserCircle,
  Bell,
  Fingerprint
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

/**
 * A sophisticated profile component for the Admin Sidebar.
 * Displays user identity, role-based badges, and quick-access management links.
 */
const AdminProfile = () => {
  const { user, auth, admin, isUserLoading } = useFirebase();

  const handleSignOut = () => {
    if (auth) {
      auth.signOut();
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
        <Skeleton className="h-12 w-12 rounded-full bg-white/10" />
        <div className='flex flex-col gap-2 flex-1'>
            <Skeleton className="h-4 w-24 bg-white/10" />
            <Skeleton className="h-3 w-32 bg-white/10" />
        </div>
      </div>
    );
  }

  const isSuper = admin?.role === 'superadmin';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="flex items-center gap-3 text-left justify-start w-full px-4 h-24 hover:bg-white/[0.08] rounded-2xl transition-all duration-500 border border-white/[0.05] group bg-white/[0.03] backdrop-blur-sm"
        >
          <div className="relative">
            <Avatar className="h-14 w-14 border-2 border-accent/30 group-hover:border-accent transition-all duration-500 shadow-2xl">
              {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'Admin'} />}
              <AvatarFallback className="bg-primary-foreground text-primary font-bold text-xl">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon size={24} />}
              </AvatarFallback>
            </Avatar>
            {isSuper && (
              <div className="absolute -bottom-1 -right-1 bg-accent rounded-full p-1 border-2 border-[#0a0c10] shadow-lg animate-pulse">
                <BadgeCheck className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </div>
          <div className="flex flex-col items-start truncate overflow-hidden">
            <span className="text-sm font-bold truncate text-white tracking-tight group-hover:text-accent transition-colors">
              {user?.displayName || 'Principal Architect'}
            </span>
            <div className="flex items-center gap-2 mt-1.5">
               <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
               <Badge variant={isSuper ? "default" : "secondary"} className="h-4 text-[9px] px-2 uppercase font-black tracking-widest rounded-full bg-accent/20 text-accent border-accent/20">
                 {admin?.role || 'Staff'}
               </Badge>
            </div>
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        side="top" 
        align="start" 
        className="w-80 p-4 bg-[#0d1117] border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[2rem] animate-in slide-in-from-bottom-4 duration-300 backdrop-blur-2xl"
      >
        <DropdownMenuLabel className="px-4 py-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">
                {isSuper ? 'Executive Tier' : 'Personnel Tier'}
              </span>
              <Badge variant="outline" className="text-[8px] border-white/10 text-white/40">v2.1.0-secure</Badge>
            </div>
            <p className="text-lg font-bold text-white truncate leading-none tracking-tight">
              {user?.email || 'Authenticated User'}
            </p>
            <div className="flex items-center gap-2 mt-3 text-white/40 group/uid">
              <Fingerprint className="w-3 h-3 group-hover/uid:text-accent transition-colors" />
              <p className="text-[10px] font-mono truncate tracking-tight">{user?.uid}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-white/10 my-3" />
        
        <DropdownMenuGroup className="space-y-1">
          <DropdownMenuItem className="focus:bg-white/[0.05] focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white/70 transition-all group">
            <UserCircle className="mr-3 h-4 w-4 text-white/30 group-hover:text-accent" />
            <span className="text-sm font-medium">Identity Management</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-white/[0.05] focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white/70 transition-all group">
            <Bell className="mr-3 h-4 w-4 text-white/30 group-hover:text-accent" />
            <span className="text-sm font-medium">Activity Stream</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-white/[0.05] focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white/70 transition-all group">
            <ShieldCheck className="mr-3 h-4 w-4 text-white/30 group-hover:text-accent" />
            <span className="text-sm font-medium">Compliance Vault</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-white/[0.05] focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white/70 transition-all group">
            <Settings className="mr-3 h-4 w-4 text-white/30 group-hover:text-accent" />
            <span className="text-sm font-medium">Interface Prefs</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator className="bg-white/10 my-4" />
        
        <DropdownMenuGroup className="space-y-1">
          <DropdownMenuItem asChild className="focus:bg-white/[0.05] focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white/70 transition-all group">
            <Link href="/" target="_blank" className="flex items-center w-full">
              <ExternalLink className="mr-3 h-4 w-4 text-white/30 group-hover:text-accent" />
              <span className="text-sm font-medium">Live Architecture</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator className="bg-white/10 my-4" />
        
        <DropdownMenuItem 
          onClick={handleSignOut} 
          className="focus:bg-destructive/20 focus:text-destructive cursor-pointer rounded-xl py-4 px-4 text-destructive font-bold transition-all mt-2"
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span className="text-sm">Sever Secure Session</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AdminProfile;