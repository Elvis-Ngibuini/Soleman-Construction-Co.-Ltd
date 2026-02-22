
'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HomePageContent } from '@/types';
import ServicesSplit from './ServicesSplit';
import { Skeleton } from '../ui/skeleton';

const ServicesSection = () => {
  const { firestore } = useFirebase();

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading } = useDoc<HomePageContent>(homeContentRef);

  const headline = homeContent?.servicesHeadline || 'Our Premium Services';
  const subheadline = homeContent?.servicesSubheadline || 'From visionary architecture to meticulous execution, we provide comprehensive solutions tailored to the most discerning tastes.';

  return (
    <section id="services" className="py-24 md:py-32 bg-background overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
            Craftsmanship & Excellence
          </span>
          {isLoading ? (
            <div className="space-y-4 max-w-2xl mx-auto">
              <Skeleton className="h-12 w-3/4 mx-auto" />
              <Skeleton className="h-24 w-full mx-auto" />
            </div>
          ) : (
            <>
              <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
                {headline}
              </h2>
              <div className="w-24 h-1 bg-accent mx-auto mb-8" />
              <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
                {subheadline}
              </p>
            </>
          )}
        </div>
        <ServicesSplit />
      </div>
    </section>
  );
};

export default ServicesSection;
