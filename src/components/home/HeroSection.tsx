'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HomePageContent } from '@/types';
import BlueprintReveal from './BlueprintReveal';
import { Skeleton } from '../ui/skeleton';

const HeroSection = () => {
  const { firestore } = useFirebase();

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading } = useDoc<HomePageContent>(homeContentRef);

  if (isLoading) {
    return (
      <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary">
        <Skeleton className="w-full h-full" />
      </section>
    );
  }
  
  if (!homeContent) {
    return (
       <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary text-primary-foreground overflow-hidden">
         <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-4 bg-black/40">
           <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter">
             From Blueprint to Reality
           </h1>
           <p className="mt-4 max-w-2xl text-lg md:text-xl text-primary-foreground/80">
             Precision in design, excellence in execution. We bring your vision to life.
           </p>
         </div>
       </section>
    );
  }

  return (
    <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary text-primary-foreground overflow-hidden">
       <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-4 bg-black/40">
        <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter">
          {homeContent.heroHeadline}
        </h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-primary-foreground/80">
          {homeContent.heroSubheadline}
        </p>
      </div>
      <BlueprintReveal
        blueprintImg={homeContent.heroBlueprintImageUrl}
        realImg={homeContent.heroRealImageUrl}
      />
    </section>
  );
};

export default HeroSection;
