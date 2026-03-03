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
import { Trash2, ShieldCheck, UserCog, MoreVertical, ShieldAlert, Shield, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const AdminManagement = () => {
  const { firestore, admin, isUserLoading } = useFirebase();
  const { toast } = useToast();
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);

  const adminsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'admins'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: admins, isLoading, error } = useCollection<AdminUser>(adminsQuery);

  const isSuperAdmin = admin?.role === 'superadmin';

  const handleDeleteAdmin = (targetAdmin: AdminUser) => {
    if (!isSuperAdmin) return;
    if (targetAdmin.uid === admin?.uid) {
      toast({
        variant: 'destructive',
        title: 'Invalid Action',
        description: 'You cannot delete your own administrative account.',
      });
      return;
    }
    setAdminToDelete(targetAdmin);
  };

  const handleConfirmDelete = async () => {
    if (!adminToDelete || !firestore) return;

    const adminRef = doc(firestore, 'admins', adminToDelete.uid);
    deleteDocumentNonBlocking(adminRef);

    toast({ title: 'Staff Removed', description: `${adminToDelete.email} has been revoked of admin access.` });
    setAdminToDelete(null);
  };

  const handleChangeRole = (targetAdmin: AdminUser, newRole: 'admin' | 'superadmin') => {
    if (!isSuperAdmin || !firestore) return;
    if (targetAdmin.uid === admin?.uid) {
      toast({
        variant: 'destructive',
        title: 'Action Prohibited',
        description: 'You cannot change your own role to prevent accidental lockout.',
      });
      return;
    }

    const adminRef = doc(firestore, 'admins', targetAdmin.uid);
    updateDocumentNonBlocking(adminRef, { role: newRole });

    toast({ 
      title: 'Role Updated', 
      description: `${targetAdmin.email} is now a ${newRole === 'superadmin' ? 'Super Admin' : 'Staff Admin'}.` 
    });
  };

  if (isLoading || isUserLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Staff Management</CardTitle>
          <CardDescription>Loading administrator accounts...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <p className="text-destructive">Error loading staff: {error.message}</p>;
  }

  return (
    <>
      <div className="space-y-6">
        {!isSuperAdmin && (
          <Alert className="bg-accent/5 border-accent/20">
            <Info className="h-4 w-4 text-accent" />
            <AlertTitle className="text-accent font-bold">Standard Admin Access</AlertTitle>
            <AlertDescription className="text-muted-foreground text-xs font-body">
              You are viewing the staff list with standard permissions. Promotion, demotion, and revocation of access are reserved for **Super Admins**.
            </AlertDescription>
          </Alert>
        )}

        <Card className="border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                  <ShieldCheck className="w-6 h-6 text-accent" />
              </div>
              <div>
                <CardTitle className="font-headline text-2xl text-primary">Staff Management</CardTitle>
                <CardDescription>
                  View and manage users with dashboard access. 
                  {isSuperAdmin && (
                    <span className="block mt-1 text-xs font-bold text-accent uppercase tracking-tighter">
                      As a Super Admin, you can promote/demote or revoke access for other staff.
                    </span>
                  )}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border rounded-xl overflow-hidden shadow-inner bg-muted/20">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">Email</TableHead>
                    <TableHead className="font-bold">Role</TableHead>
                    <TableHead className="font-bold">Date Joined</TableHead>
                    <TableHead className="text-right font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins && admins.map((item) => (
                    <TableRow key={item.uid} className="hover:bg-primary/5 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span className="text-primary font-bold">{item.email}</span>
                          <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-tighter">{item.uid}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.role === 'superadmin' ? 'default' : 'secondary'} className="rounded-full px-3">
                          {item.role === 'superadmin' ? (
                            <ShieldAlert className="w-3 h-3 mr-1 inline" />
                          ) : (
                            <UserCog className="w-3 h-3 mr-1 inline" />
                          )}
                          {item.role === 'superadmin' ? 'Super Admin' : 'Staff Admin'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {item.createdAt ? format(item.createdAt.toDate(), 'PPP') : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        {isSuperAdmin && item.uid !== admin?.uid ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuLabel>Manage Staff</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {item.role === 'admin' ? (
                                <DropdownMenuItem onClick={() => handleChangeRole(item, 'superadmin')}>
                                  <ShieldAlert className="mr-2 h-4 w-4 text-accent" />
                                  <span>Promote to Super</span>
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleChangeRole(item, 'admin')}>
                                  <Shield className="mr-2 h-4 w-4" />
                                  <span>Demote to Staff</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteAdmin(item)}
                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Revoke Access</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-xs text-muted-foreground italic px-2">
                            {item.uid === admin?.uid ? 'Current User' : 'Protected'}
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
        <AlertDialogContent className="rounded-2xl border-none shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-headline text-2xl text-primary">Revoke Admin Access?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              You are about to remove administrative privileges for <strong className="text-primary">{adminToDelete?.email}</strong>. This user will no longer be able to access this dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-lg">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90 rounded-lg font-bold">
              Revoke Access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AdminManagement;
