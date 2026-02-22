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

  // Default values matching HomepageManagement
  const headline = homeContent?.heroHeadline || 'From Blueprint to Reality';
  const subheadline = homeContent?.heroSubheadline || 'Precision in design, excellence in execution. We bring your vision to life.';
  const blueprintImg = homeContent?.heroBlueprintImageUrl || 'https://images.unsplash.com/photo-1721244654346-9be0c0129e36?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHxibHVlcHJpbnQlMjBhcmNoaXRlY3R1cmFsfGVufDB8fHx8MTc3MTc2MzcwNnww&ixlib=rb-4.1.0&q=80&w=1080';
  const realImg = homeContent?.heroRealImageUrl || 'https://images.unsplash.com/photo-1613977257363-707ba9348227?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxtb2Rlcm4lMjBob3VzZXxlbnwwfHx8fDE3NzE2NjY2MjJ8MA&ixlib=rb-4.1.0&q=80&w=1080';

  if (isLoading) {
    return (
      <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary">
        <Skeleton className="w-full h-full" />
      </section>
    );
  }

  return (
    <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary text-primary-foreground overflow-hidden">
       <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-4 bg-black/40">
        <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter max-w-5xl mx-auto leading-tight">
          {headline}
        </h1>
        <p className="mt-6 max-w-2xl text-lg md:text-xl text-primary-foreground/80 font-body">
          {subheadline}
        </p>
      </div>
      <BlueprintReveal
        blueprintImg={blueprintImg}
        realImg={realImg}
      />
    </section>
  );
};

export default HeroSection;
