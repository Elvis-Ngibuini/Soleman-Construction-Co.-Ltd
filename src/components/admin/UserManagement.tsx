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
    toast({ title: 'Deleting user data...', description: `Removing all records for user ${userId}.`});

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

        toast({ title: 'Success', description: `All data for user ${userId} has been deleted.` });
    } catch (error: any) {
        console.error("Error deleting user data:", error);
        toast({ variant: 'destructive', title: 'Deletion Failed', description: error.message || 'Could not delete all user data.' });
    } finally {
        setUserToDelete(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            View users who have submitted reviews or estimate requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">User ID</TableHead>
                  <TableHead>Latest Known Name</TableHead>
                  <TableHead className="text-center">Reviews</TableHead>
                  <TableHead className="text-center">Estimates</TableHead>
                  <TableHead>Last Activity</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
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
                        <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{user.id}</TableCell>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell className="text-center">{user.reviewCount}</TableCell>
                      <TableCell className="text-center">{user.estimateCount}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.lastActivity ? formatDistanceToNowStrict(user.lastActivity, { addSuffix: true }) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(user)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                              <span className="sr-only">Delete User Data</span>
                          </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No user activity found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              <TableCaption>A list of users who have submitted reviews or estimates.</TableCaption>
            </Table>
          </div>
        </CardContent>
      </Card>
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all data associated with user <strong className="font-mono">{userToDelete?.id}</strong>, including all their reviews and estimate requests.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90">
                    Delete Data
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default UserManagement;
