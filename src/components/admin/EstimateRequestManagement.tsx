'use client';

import { useState } from 'react';
import { useCollection, useFirebase, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { collectionGroup, query, orderBy, doc } from 'firebase/firestore';
import { ConstructionEstimateRequest } from '@/types';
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
import { useToast } from '@/hooks/use-toast';
import { Trash2 } from 'lucide-react';

const EstimateRequestManagement = () => {
  const { firestore, user, isUserLoading } = useFirebase();
  const { toast } = useToast();
  const [requestToDelete, setRequestToDelete] = useState<ConstructionEstimateRequest | null>(null);

  const requestsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collectionGroup(firestore, 'estimate_requests'), orderBy('requestDate', 'desc'));
  }, [firestore, user]);

  const { data: requests, isLoading, error } = useCollection<ConstructionEstimateRequest>(requestsQuery);

  const handleDeleteRequest = (request: ConstructionEstimateRequest) => {
    setRequestToDelete(request);
  };

  const handleConfirmDelete = async () => {
    if (!requestToDelete || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not perform deletion.',
      });
      return;
    }

    const { userId, id: requestId } = requestToDelete;
    const requestRef = doc(firestore, `users/${userId}/estimate_requests`, requestId);
    deleteDocumentNonBlocking(requestRef);

    toast({ title: 'Success', description: `Estimate request has been deleted.` });
    setRequestToDelete(null);
  };

  if (isLoading || isUserLoading) {
    return (
        <Card>
            <CardHeader>
              <CardTitle>Estimate Requests</CardTitle>
              <CardDescription>
                View all user-submitted construction estimate requests.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Plot Size</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Bedrooms</TableHead>
                                <TableHead className="w-[250px]">User ID</TableHead>
                                <TableHead className="text-right w-[100px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-9 w-9" /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
  }

  if (error) {
    return <p className="text-destructive">Error loading estimate requests: {error.message}</p>;
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Estimate Requests</CardTitle>
        <CardDescription>
          View all user-submitted construction estimate requests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Plot Size</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Bedrooms</TableHead>
                <TableHead className="w-[250px]">User ID</TableHead>
                <TableHead className="text-right w-[100px]">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests && requests.length > 0 ? (
                requests.map((request) => (
                    <TableRow key={request.id}>
                    <TableCell>
                        {request.requestDate ? format(request.requestDate.toDate(), 'PPp') : ''}
                    </TableCell>
                    <TableCell className="font-medium">{request.plotSize}</TableCell>
                    <TableCell className="text-muted-foreground">{request.location}</TableCell>
                    <TableCell className="text-center">{request.numberOfBedrooms}</TableCell>
                    <TableCell className="text-muted-foreground text-xs font-mono">{request.userId}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(request)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Delete Request</span>
                      </Button>
                    </TableCell>
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                    No estimate requests found.
                    </TableCell>
                </TableRow>
                )}
            </TableBody>
            <TableCaption>A list of all user-submitted construction estimate requests.</TableCaption>
            </Table>
        </div>
      </CardContent>
    </Card>
    <AlertDialog open={!!requestToDelete} onOpenChange={(open) => !open && setRequestToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this estimate request.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90">
                    Delete
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EstimateRequestManagement;
