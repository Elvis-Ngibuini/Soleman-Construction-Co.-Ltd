'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { Review } from '@/types';
import StarRating from '../ui/star-rating';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { Quote } from 'lucide-react';
import { useState, useEffect } from 'react';

// Use stable dates for dummy data to avoid hydration mismatches
const DUMMY_REVIEWS: Review[] = [
  {
    id: 'r1',
    name: 'Sarah Maina',
    reviewText: 'The attention to detail in our Kileleshwa villa was extraordinary. Soleman delivered a masterpiece that far exceeded our expectations.',
    rating: 5,
    createdAt: Timestamp.fromDate(new Date('2024-02-01')),
    userId: 'dummy1'
  },
  {
    id: 'r2',
    name: 'David Omondi',
    reviewText: 'Professional from start to finish. Their architectural vision is truly unique in the Nairobi market, blending luxury with modern functionality.',
    rating: 5,
    createdAt: Timestamp.fromDate(new Date('2024-02-15')),
    userId: 'dummy2'
  },
  {
    id: 'r3',
    name: 'James Karanja',
    reviewText: "The 'Plot-to-Keys' process made building our investment property completely stress-free. Their project management is top-tier.",
    rating: 5,
    createdAt: Timestamp.fromDate(new Date('2024-03-01')),
    userId: 'dummy3'
  }
];

const ReviewList = () => {
    const firestore = useFirestore();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reviews'), orderBy('createdAt', 'desc'), limit(9));
    }, [firestore]);

    const { data: dbReviews, isLoading, error } = useCollection<Review>(reviewsQuery);

    const reviews = (dbReviews && dbReviews.length > 0) ? dbReviews : DUMMY_REVIEWS;

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="border-none shadow-none bg-transparent">
                        <CardHeader className='flex flex-row items-center gap-4 p-0 mb-6'>
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-[150px]" />
                                <Skeleton className="h-4 w-[100px]" />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4 p-0">
                             <Skeleton className="h-5 w-[120px]" />
                             <Skeleton className="h-24 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (error) {
        return <p className="text-destructive text-center py-10 font-medium">Unable to load client testimonials at this time.</p>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {reviews.map(review => (
                <Card key={review.id} className="bg-card border-none shadow-xl flex flex-col p-8 group hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
                    {/* Decorative Quote Icon */}
                    <Quote className="absolute -top-4 -right-4 w-24 h-24 text-primary/5 group-hover:text-accent/5 transition-colors duration-500" />
                    
                    <CardHeader className="p-0 mb-6">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-14 w-14 border-2 border-accent/20">
                                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                                    {review.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className="font-headline text-xl font-bold text-primary group-hover:text-accent transition-colors duration-500">
                                    {review.name}
                                </h3>
                                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1" suppressHydrationWarning>
                                    {isMounted && review.createdAt && typeof review.createdAt.toDate === 'function' 
                                      ? formatDistanceToNow(review.createdAt.toDate(), { addSuffix: true }) 
                                      : 'Verified Client'}
                                </p>
                            </div>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="p-0 flex-grow flex flex-col">
                        <StarRating rating={review.rating} readOnly={true} size={18} className="mb-4" />
                        <blockquote className="flex-grow text-muted-foreground leading-relaxed italic border-l-2 border-accent/30 pl-4 py-1 font-body text-lg">
                            "{review.reviewText}"
                        </blockquote>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default ReviewList;
