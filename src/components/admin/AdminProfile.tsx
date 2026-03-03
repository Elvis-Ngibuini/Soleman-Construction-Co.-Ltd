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
} from '@/components/ui/dropdown-menu';
import { LogOut, User as UserIcon, Settings, ShieldCheck, ExternalLink, ShieldAlert, BadgeCheck } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';
import { Badge } from '../ui/badge';

const AdminProfile = () => {
  const { user, auth, admin, isUserLoading } = useFirebase();

  const handleSignOut = () => {
    if (auth) {
      auth.signOut();
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5">
        <Skeleton className="h-10 w-10 rounded-full bg-white/10" />
        <div className='flex flex-col gap-2'>
            <Skeleton className="h-3 w-20 bg-white/10" />
            <Skeleton className="h-2 w-28 bg-white/10" />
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
          className="flex items-center gap-3 text-left justify-start w-full px-4 h-20 hover:bg-white/10 rounded-2xl transition-all duration-300 border border-white/5 group bg-white/5"
        >
          <div className="relative">
            <Avatar className="h-12 w-12 border-2 border-accent/20 group-hover:border-accent transition-colors shadow-xl">
              {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
              <AvatarFallback className="bg-primary-foreground text-primary font-bold text-lg">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon size={20} />}
              </AvatarFallback>
            </Avatar>
            {isSuper && (
              <div className="absolute -bottom-1 -right-1 bg-accent rounded-full p-1 border-2 border-sidebar-background shadow-lg">
                <BadgeCheck className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div className="flex flex-col items-start truncate overflow-hidden">
            <span className="text-sm font-bold truncate text-white tracking-tight">
              {user?.displayName || 'Soleman Director'}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
               <Badge variant={isSuper ? "default" : "secondary"} className="h-4 text-[9px] px-1.5 uppercase font-bold tracking-tighter rounded-full bg-accent/20 text-accent border-accent/20">
                 {admin?.role || 'Staff'}
               </Badge>
            </div>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-72 p-3 bg-[#0a0c10] border-white/10 shadow-3xl rounded-2xl animate-in slide-in-from-bottom-2">
        <DropdownMenuLabel className="px-4 py-4">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold text-accent uppercase tracking-[0.2em] mb-1">
              {isSuper ? 'Executive Privileges' : 'Staff Access'}
            </p>
            <p className="text-sm font-bold text-white truncate leading-none">{user?.email || 'Authenticated User'}</p>
            <p className="text-[10px] text-gray-500 font-mono mt-2 truncate">{user?.uid}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10 my-2" />
        <DropdownMenuItem className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white transition-all group">
          <ShieldCheck className="mr-3 h-4 w-4 text-gray-400 group-hover:text-accent" />
          <span className="text-sm font-medium">Security & Compliance</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white transition-all group">
          <Settings className="mr-3 h-4 w-4 text-gray-400 group-hover:text-accent" />
          <span className="text-sm font-medium">Console Preferences</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10 my-2" />
        <DropdownMenuItem asChild className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-xl py-3 px-4 text-white transition-all group">
          <Link href="/" target="_blank" className="flex items-center w-full">
            <ExternalLink className="mr-3 h-4 w-4 text-gray-400 group-hover:text-accent" />
            <span className="text-sm font-medium">Public Viewpoint</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10 my-2" />
        <DropdownMenuItem 
          onClick={handleSignOut} 
          className="focus:bg-destructive/20 focus:text-destructive cursor-pointer rounded-xl py-3 px-4 text-destructive font-bold transition-all"
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span className="text-sm">Terminate Session</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AdminProfile;