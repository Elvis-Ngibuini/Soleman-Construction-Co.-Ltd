'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import {
  collection,
  collectionGroup,
  query,
  where,
  getDocs,
  writeBatch,
  doc
} from 'firebase/firestore';
import { Review, ConstructionEstimateRequest } from '@/types';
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
import { Button } from '@/components/ui/button';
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
import { Skeleton } from '../ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNowStrict } from 'date-fns';
import { Trash2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type UserSummary = {
  id: string;
  name: string;
  reviewCount: number;
  estimateCount: number;
  lastActivity: Date | null;
};

const UserManagement = () => {
  const { firestore, auth, user, isUserLoading: isUserLoadingAuth } = useFirebase();
  const { toast } = useToast();
  const [userToDelete, setUserToDelete] = useState<UserSummary | null>(null);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'reviews'));
  }, [firestore]);
  const { data: reviews, isLoading: isLoadingReviews } = useCollection<Review>(reviewsQuery);

  const requestsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collectionGroup(firestore, 'estimate_requests'));
  }, [firestore, user]);
  const { data: requests, isLoading: isLoadingRequests } = useCollection<ConstructionEstimateRequest>(requestsQuery);

  const users = useMemo(() => {
    if (!reviews || !requests) return [];
    
    const userMap = new Map<string, {
        reviewCount: number;
        estimateCount: number;
        lastActivity: Date | null;
        name: string;
    }>();

    reviews.forEach(review => {
        let user = userMap.get(review.userId);
        if (!user) {
            user = { reviewCount: 0, estimateCount: 0, lastActivity: null, name: review.name };
        }
        user.reviewCount += 1;
        if (!user.lastActivity || review.createdAt.toDate() > user.lastActivity) {
            user.lastActivity = review.createdAt.toDate();
        }
        if (review.name && (!user.name || user.name === 'Anonymous')) {
            user.name = review.name;
        }
        userMap.set(review.userId, user);
    });

    requests.forEach(request => {
        let user = userMap.get(request.userId);
        if (!user) {
            user = { reviewCount: 0, estimateCount: 0, lastActivity: null, name: 'Anonymous' };
        }
        user.estimateCount += 1;
        if (!user.lastActivity || request.requestDate.toDate() > user.lastActivity) {
            user.lastActivity = request.requestDate.toDate();
        }
        userMap.set(request.userId, user);
    });

    return Array.from(userMap.entries()).map(([id, data]) => ({ id, ...data }))
        .sort((a, b) => (b.lastActivity?.getTime() ?? 0) - (a.lastActivity?.getTime() ?? 0));
  }, [reviews, requests]);

  const isLoading = isLoadingReviews || isLoadingRequests || isUserLoadingAuth;

  const handleDeleteRequest = (user: UserSummary) => {
    setUserToDelete(user);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || !firestore || !auth?.currentUser) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not perform deletion. Please ensure you are signed in.',
        });
        return;
    }
    
    const userId = userToDelete.id;
    toast({ title: 'Processing...', description: `Clearing data for user ${userId}.`});

    try {
        const batch = writeBatch(firestore);

        const reviewsToDeleteQuery = query(collection(firestore, 'reviews'), where('userId', '==', userId));
        const reviewSnapshots = await getDocs(reviewsToDeleteQuery);
        reviewSnapshots.forEach(doc => batch.delete(doc.ref));

        const userDocRef = doc(firestore, 'users', userId);
        const requestsToDeleteQuery = query(collection(userDocRef, 'estimate_requests'));

        const requestSnapshots = await getDocs(requestsToDeleteQuery);
        requestSnapshots.forEach(doc => batch.delete(doc.ref));

        await batch.commit();

        toast({ title: 'Success', description: `User data permanently removed.` });
    } catch (error: any) {
        // Create contextual error for batch failure
        const permissionError = new FirestorePermissionError({
          path: `/users/${userId}`,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    } finally {
        setUserToDelete(null);
    }
  };

  return (
    <>
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">User Activity Overview</CardTitle>
          <CardDescription>
            Monitor interactions from clients who have submitted reviews or requested estimates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-xl overflow-hidden shadow-inner bg-muted/20">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[200px] font-bold">User ID</TableHead>
                  <TableHead className="font-bold">Client Name</TableHead>
                  <TableHead className="text-center font-bold">Reviews</TableHead>
                  <TableHead className="text-center font-bold">Estimates</TableHead>
                  <TableHead className="font-bold">Last Activity</TableHead>
                  <TableHead className="text-right font-bold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user.id} className="hover:bg-primary/5 transition-colors">
                      <TableCell className="font-mono text-[10px] text-muted-foreground uppercase tracking-tighter truncate max-w-[150px]" title={user.id}>{user.id}</TableCell>
                      <TableCell className="font-bold text-primary">{user.name}</TableCell>
                      <TableCell className="text-center font-medium">
                        <span className="bg-primary/5 px-2 py-1 rounded-md">{user.reviewCount}</span>
                      </TableCell>
                      <TableCell className="text-center font-medium">
                         <span className="bg-accent/10 text-accent px-2 py-1 rounded-md">{user.estimateCount}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs italic">
                        {user.lastActivity ? formatDistanceToNowStrict(user.lastActivity, { addSuffix: true }) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteRequest(user)}
                            className="hover:bg-destructive/10 group"
                          >
                              <Trash2 className="h-4 w-4 text-muted-foreground group-hover:text-destructive transition-colors" />
                              <span className="sr-only">Delete User Data</span>
                          </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                      No client activity has been recorded yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              <TableCaption className="py-4">Comprehensive list of interactive site visitors.</TableCaption>
            </Table>
          </div>
        </CardContent>
      </Card>
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent className="rounded-2xl border-none shadow-2xl">
            <AlertDialogHeader>
                <AlertDialogTitle className="font-headline text-2xl text-primary">Confirm Data Removal</AlertDialogTitle>
                <AlertDialogDescription className="text-base">
                    You are about to permanently delete all records for <strong className="text-primary">{userToDelete?.name}</strong> (<span className="font-mono text-xs">{userToDelete?.id}</span>). This includes all reviews and estimate requests. This action is irreversible.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="rounded-lg">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90 rounded-lg font-bold">
                    Delete All Records
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default UserManagement;
