'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Review } from '@/types';
import StarRating from '../ui/star-rating';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

const ReviewList = () => {
    const firestore = useFirestore();
    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reviews'), orderBy('createdAt', 'desc'), limit(9));
    }, [firestore]);

    const { data: reviews, isLoading, error } = useCollection<Review>(reviewsQuery);

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader className='flex flex-row items-center gap-4'>
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-[150px]" />
                                <Skeleton className="h-4 w-[100px]" />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <Skeleton className="h-5 w-[120px]" />
                             <Skeleton className="h-12 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (error) {
        // The permission error is already thrown globally by the useCollection hook
        // and will be caught by the error boundary.
        // We can show a simple message here.
        return <p className="text-destructive text-center">Could not load reviews.</p>;
    }

    if (!reviews || reviews.length === 0) {
        return <p className="text-center text-muted-foreground">No reviews yet. Be the first to add one!</p>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map(review => (
                <Card key={review.id} className="bg-card flex flex-col">
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarFallback>{review.name.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-lg">{review.name}</CardTitle>
                                <p className="text-sm text-muted-foreground">
                                    {review.createdAt ? formatDistanceToNow(review.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                                </p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 flex-grow flex flex-col">
                        <StarRating rating={review.rating} readOnly={true} size={20} />
                        <blockquote className="flex-grow text-muted-foreground italic border-l-2 border-border pl-4">"{review.reviewText}"</blockquote>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default ReviewList;
