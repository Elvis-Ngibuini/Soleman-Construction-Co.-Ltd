'use client';

import { useCollection, useFirebase, useMemoFirebase, deleteDocumentNonBlocking, initiateAnonymousSignIn } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Review } from '@/types';
import StarRating from '../ui/star-rating';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { format } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

const ReviewManagement = () => {
  const { firestore, user, auth } = useFirebase();
  const { toast } = useToast();

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'reviews'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: reviews, isLoading, error } = useCollection<Review>(reviewsQuery);

  const handleDelete = (reviewId: string) => {
    if (!firestore || !auth) {
        toast({ variant: 'destructive', title: 'Error', description: 'Firebase not configured.' });
        return;
    }
    if (!user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be signed in to delete reviews. Please try again.' });
        initiateAnonymousSignIn(auth);
        return;
    }

    const reviewRef = doc(firestore, 'reviews', reviewId);
    deleteDocumentNonBlocking(reviewRef);
    toast({ title: 'Review Deleted', description: 'The review has been removed.' });
  };

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
              <CardTitle>Manage Reviews</CardTitle>
              <CardDescription>
                View and delete client reviews from here.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">Name</TableHead>
                                <TableHead className="w-[120px]">Rating</TableHead>
                                <TableHead>Review</TableHead>
                                <TableHead className="w-[180px]">Date</TableHead>
                                <TableHead className="text-right w-[100px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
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
    return <p className="text-destructive">Error loading reviews: {error.message}</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Reviews</CardTitle>
        <CardDescription>
          View and delete client reviews from here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[150px]">Name</TableHead>
                <TableHead className="w-[120px]">Rating</TableHead>
                <TableHead>Review</TableHead>
                <TableHead className="w-[180px]">Date</TableHead>
                <TableHead className="text-right w-[100px]">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {reviews && reviews.length > 0 ? (
                reviews.map((review) => (
                    <TableRow key={review.id}>
                    <TableCell className="font-medium">{review.name}</TableCell>
                    <TableCell>
                        <StarRating rating={review.rating} readOnly={true} size={16} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{review.reviewText}</TableCell>
                    <TableCell>
                        {review.createdAt ? format(review.createdAt.toDate(), 'PPp') : ''}
                    </TableCell>
                    <TableCell className="text-right">
                        <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(review.id)}
                        >
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                    No reviews found.
                    </TableCell>
                </TableRow>
                )}
            </TableBody>
            <TableCaption>A list of client reviews.</TableCaption>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReviewManagement;
