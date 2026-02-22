'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { RoadmapStep } from '@/types';
import { getIcon } from '@/components/icons';
import { Skeleton } from '../ui/skeleton';

const Roadmap = () => {
  const firestore = useFirestore();
  const roadmapQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'roadmap_steps'), orderBy('order'));
  }, [firestore]);

  const { data: roadmapSteps, isLoading, error } = useCollection<RoadmapStep>(roadmapQuery);

  if (isLoading) {
    return (
      <div className="relative max-w-3xl mx-auto space-y-12">
        <div className="absolute left-6 top-0 h-full w-0.5 bg-border -translate-x-1/2" aria-hidden="true"></div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="relative flex items-start gap-8">
            <Skeleton className="relative z-10 flex h-14 w-14 rounded-full" />
            <div className="pt-3 w-full">
              <Skeleton className="h-8 w-1/2 mb-2" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-center py-10 font-medium">Unable to load the process roadmap.</p>;
  }
  
  if (!roadmapSteps || roadmapSteps.length === 0) {
    return <p className="text-center text-muted-foreground py-10 italic">No roadmap steps have been defined yet.</p>;
  }

  return (
    <div className="relative max-w-3xl mx-auto">
      {/* Central Line */}
      <div className="absolute left-7 md:left-8 top-0 h-full w-0.5 bg-gradient-to-b from-accent/50 via-border to-transparent -translate-x-1/2" aria-hidden="true"></div>
      
      <div className="space-y-16">
        {roadmapSteps.map((step, index) => {
            const Icon = getIcon(step.icon);
            return (
                <div key={step.id} className="relative flex items-start gap-8 group">
                    {/* Circle Indicator */}
                    <div className="relative z-10 flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full bg-background border-2 border-primary/20 shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:border-accent">
                      <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors duration-500 group-hover:bg-accent">
                          <Icon className="h-5 w-5 md:h-6 md:w-6 transition-transform duration-500 group-hover:rotate-[360deg]" />
                      </div>
                      {/* Floating Step Number */}
                      <div className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-background">
                        {index + 1}
                      </div>
                    </div>
                    
                    {/* Text Content */}
                    <div className="pt-3 flex-1">
                      <h3 className="font-headline text-2xl md:text-3xl font-bold text-primary mb-2 transition-colors duration-500 group-hover:text-accent">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-base md:text-lg max-w-xl font-body">
                        {step.description}
                      </p>
                    </div>
                </div>
            )}
        )}
      </div>
    </div>
  );
};

export default Roadmap;