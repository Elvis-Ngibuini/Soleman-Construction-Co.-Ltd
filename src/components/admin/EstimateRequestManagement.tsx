'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, orderBy } from 'firebase/firestore';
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

const EstimateRequestManagement = () => {
  const { firestore, user, isUserLoading } = useFirebase();

  const requestsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Query the 'estimate_requests' collection group across all users
    return query(collectionGroup(firestore, 'estimate_requests'), orderBy('requestDate', 'desc'));
  }, [firestore, user]);

  const { data: requests, isLoading, error } = useCollection<ConstructionEstimateRequest>(requestsQuery);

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
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </CardContent>
        </Card>
    )
  }

  if (error) {
    return <p className="text-destructive">Error loading estimate requests: {error.message}</p>;
  }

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
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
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
  );
};

export default EstimateRequestManagement;
