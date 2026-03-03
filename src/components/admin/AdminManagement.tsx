'use client';

import { useState } from 'react';
import { useCollection, useFirebase, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { AdminUser } from '@/types/auth';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { format } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Trash2, ShieldCheck, UserCog, MoreVertical, ShieldAlert, Shield, Info, Mail } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const AdminManagement = () => {
  const { firestore, admin, isUserLoading } = useFirebase();
  const { toast } = useToast();
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);

  const adminsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'Admins'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: admins, isLoading, error } = useCollection<AdminUser>(adminsQuery);

  const isSuperAdmin = admin?.role === 'superadmin';

  const handleDeleteAdmin = (targetAdmin: AdminUser) => {
    if (!isSuperAdmin) return;
    if (targetAdmin.uid === admin?.uid) {
      toast({
        variant: 'destructive',
        title: 'Action Restrained',
        description: 'Self-termination is prohibited for security stability.',
      });
      return;
    }
    setAdminToDelete(targetAdmin);
  };

  const handleConfirmDelete = async () => {
    if (!adminToDelete || !firestore) return;

    const adminRef = doc(firestore, 'Admins', adminToDelete.uid);
    deleteDocumentNonBlocking(adminRef);

    toast({ title: 'Access Revoked', description: `Administrative privileges for ${adminToDelete.email} have been terminated.` });
    setAdminToDelete(null);
  };

  const handleChangeRole = (targetAdmin: AdminUser, newRole: 'admin' | 'superadmin') => {
    if (!isSuperAdmin || !firestore) return;
    if (targetAdmin.uid === admin?.uid) {
      toast({
        variant: 'destructive',
        title: 'Operation Denied',
        description: 'Changing your own clearance level is locked to prevent session failure.',
      });
      return;
    }

    const adminRef = doc(firestore, 'Admins', targetAdmin.uid);
    updateDocumentNonBlocking(adminRef, { role: newRole });

    toast({ 
      title: 'Clearance Updated', 
      description: `${targetAdmin.email} has been adjusted to ${newRole === 'superadmin' ? 'Super Admin' : 'Staff'}.` 
    });
  };

  if (isLoading || isUserLoading) {
    return (
      <Card className="border-none shadow-2xl bg-white/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-headline">Staff Protocol</CardTitle>
          <CardDescription>Initialising personnel database...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <p className="text-destructive font-bold p-10 bg-destructive/5 rounded-xl border border-destructive/10">Synchronisation Failure: {error.message}</p>;
  }

  return (
    <>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        {!isSuperAdmin && (
          <Alert className="bg-accent/5 border-accent/20 rounded-2xl p-6">
            <Info className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent font-bold font-headline text-lg">Staff Level Access</AlertTitle>
            <AlertDescription className="text-muted-foreground text-sm mt-2 font-body max-w-2xl">
              Personnel modifications and clearance adjustments are reserved for **Executive Super Admins**. Your current session is in Read-Only mode for the staff registry.
            </AlertDescription>
          </Alert>
        )}

        <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="p-10 pb-6">
            <div className="flex items-center gap-6">
              <div className="bg-accent/10 p-4 rounded-2xl shadow-inner shadow-accent/5">
                  <ShieldCheck className="w-8 h-8 text-accent" />
              </div>
              <div>
                <CardTitle className="font-headline text-3xl text-primary tracking-tight">Staff Registry</CardTitle>
                <CardDescription className="text-muted-foreground text-lg mt-1 font-body">
                  Maintain and manage internal personnel access levels.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-10 pt-0">
            <div className="border border-primary/5 rounded-3xl overflow-hidden shadow-2xl shadow-primary/5 bg-white">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="hover:bg-transparent border-primary/5">
                    <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Administrator</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Clearance</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Enrolment Date</TableHead>
                    <TableHead className="text-right font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Command</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins && admins.map((item) => (
                    <TableRow key={item.uid} className="hover:bg-primary/[0.02] transition-colors border-primary/5 group">
                      <TableCell className="py-8 px-8">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-primary/5 flex items-center justify-center border border-primary/10">
                            <Mail className="h-4 w-4 text-primary/40" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-primary font-bold text-base tracking-tight">{item.email}</span>
                            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-tighter mt-0.5 opacity-60">{item.uid}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-8">
                        <Badge variant={item.role === 'superadmin' ? 'default' : 'secondary'} className={`rounded-full px-4 py-1 text-[10px] font-bold uppercase tracking-widest border-none ${
                          item.role === 'superadmin' ? 'bg-accent text-white' : 'bg-primary/5 text-primary'
                        }`}>
                          {item.role === 'superadmin' ? (
                            <ShieldAlert className="w-3 h-3 mr-2 inline" />
                          ) : (
                            <UserCog className="w-3 h-3 mr-2 inline" />
                          )}
                          {item.role === 'superadmin' ? 'Super Admin' : 'Staff Admin'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm py-8 px-8 font-medium">
                        {item.createdAt ? format(item.createdAt.toDate(), 'PPP') : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right py-8 px-8">
                        {isSuperAdmin && item.uid !== admin?.uid ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-primary/5">
                                <MoreVertical className="h-5 w-5 text-muted-foreground" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 p-2 bg-white border-primary/10 shadow-3xl rounded-2xl">
                              <DropdownMenuLabel className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Adjust clearance</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-primary/5" />
                              {item.role === 'admin' ? (
                                <DropdownMenuItem onClick={() => handleChangeRole(item, 'superadmin')} className="py-3 px-4 rounded-xl cursor-pointer hover:bg-accent/5 group">
                                  <ShieldAlert className="mr-3 h-4 w-4 text-accent transition-transform group-hover:scale-110" />
                                  <span className="text-sm font-medium">Promote to Executive</span>
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleChangeRole(item, 'admin')} className="py-3 px-4 rounded-xl cursor-pointer hover:bg-primary/5 group">
                                  <Shield className="mr-3 h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                                  <span className="text-sm font-medium">Demote to Standard</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator className="bg-primary/5" />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteAdmin(item)}
                                className="py-3 px-4 rounded-xl text-destructive focus:text-destructive focus:bg-destructive/5 cursor-pointer font-bold group"
                              >
                                <Trash2 className="mr-3 h-4 w-4 transition-transform group-hover:scale-110" />
                                <span className="text-sm">Revoke Clearance</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 italic px-4">
                            {item.uid === admin?.uid ? 'Current Session' : 'Protected Record'}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!adminToDelete} onOpenChange={(open) => !open && setAdminToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] border-none shadow-3xl p-12 bg-white max-w-xl">
          <AlertDialogHeader>
            <div className="bg-destructive/10 p-6 rounded-[2rem] w-fit mb-8">
              <ShieldAlert className="w-10 h-10 text-destructive" />
            </div>
            <AlertDialogTitle className="font-headline text-4xl text-primary leading-tight tracking-tight">Security Breach Risk: Revoke Access?</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-muted-foreground mt-4 leading-relaxed font-body">
              Confirming this command will immediately terminate all administrative privileges for <strong className="text-primary font-bold">{adminToDelete?.email}</strong>. This individual will be barred from console entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-12 gap-4">
            <AlertDialogCancel className="rounded-2xl h-14 px-10 text-base font-headline border-primary/10 hover:bg-primary/5 transition-all">Abort</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90 rounded-2xl h-14 px-10 text-base font-headline font-bold shadow-xl shadow-destructive/20 transition-all">
              Execute Revocation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AdminManagement;