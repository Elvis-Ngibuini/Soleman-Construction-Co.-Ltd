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
import { LogOut, User as UserIcon, Settings, ShieldCheck, ExternalLink, ShieldAlert } from 'lucide-react';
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
      <div className="flex items-center gap-3 p-4">
        <Skeleton className="h-10 w-10 rounded-full bg-white/10" />
        <div className='flex flex-col gap-2'>
            <Skeleton className="h-3 w-24 bg-white/10" />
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
          className="flex items-center gap-3 text-left justify-start w-full px-4 h-20 hover:bg-white/10 rounded-xl transition-all duration-300 border border-transparent hover:border-white/5"
        >
          <div className="relative">
            <Avatar className="h-12 w-12 border-2 border-accent/20 ring-2 ring-transparent group-hover:ring-accent/40 transition-all">
              {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
              <AvatarFallback className="bg-accent text-white font-bold">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon size={20} />}
              </AvatarFallback>
            </Avatar>
            {isSuper && (
              <div className="absolute -bottom-1 -right-1 bg-accent rounded-full p-1 border-2 border-[#161b22]">
                <ShieldAlert className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div className="flex flex-col items-start truncate overflow-hidden">
            <span className="text-sm font-bold truncate text-white">
              {user?.displayName || 'Soleman Staff'}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
               <Badge variant={isSuper ? "default" : "secondary"} className="h-4 text-[9px] px-1.5 uppercase font-bold tracking-tighter">
                 {admin?.role || 'Staff'}
               </Badge>
            </div>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-64 p-2 bg-sidebar border-white/10 shadow-2xl">
        <DropdownMenuLabel className="px-3 py-2">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold text-accent uppercase tracking-widest">
              {isSuper ? 'Super Admin Session' : 'Admin Session'}
            </p>
            <p className="text-sm font-medium text-white truncate">{user?.email || user?.uid}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-md py-2 text-white">
          <ShieldCheck className="mr-3 h-4 w-4" />
          <span>Security Overview</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-md py-2 text-white">
          <Settings className="mr-3 h-4 w-4" />
          <span>Dashboard Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem asChild className="focus:bg-white/5 focus:text-accent cursor-pointer rounded-md py-2 text-white">
          <Link href="/" target="_blank" className="flex items-center w-full">
            <ExternalLink className="mr-3 h-4 w-4" />
            <span>View Live Site</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem 
          onClick={handleSignOut} 
          className="focus:bg-destructive/20 focus:text-destructive cursor-pointer rounded-md py-2 text-destructive font-bold"
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span>End Session</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AdminProfile;
