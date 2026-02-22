
'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HomePageContent } from '@/types';
import AddReview from "./AddReview";
import ReviewList from "./ReviewList";
import { Skeleton } from '../ui/skeleton';

const ReviewsSection = () => {
  const { firestore } = useFirebase();

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading } = useDoc<HomePageContent>(homeContentRef);

  const headline = homeContent?.reviewsHeadline || 'What Our Clients Say';
  const subheadline = homeContent?.reviewsSubheadline || 'We take immense pride in the lasting relationships we build with our discerning clients through excellence and transparency.';

  return (
    <section id="reviews" className="py-24 md:py-32 bg-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="text-center md:text-left flex-1">
                <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
                  Client Testimonials
                </span>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                ) : (
                  <>
                    <h2 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                        {headline}
                    </h2>
                    <div className="w-20 h-1 bg-accent mt-6 mb-4 hidden md:block" />
                    <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed">
                        {subheadline}
                    </p>
                  </>
                )}
            </div>
            <div className="flex-shrink-0">
              <AddReview />
            </div>
        </div>
        <ReviewList />
      </div>
    </section>
  );
};

export default ReviewsSection;
