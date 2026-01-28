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
      <div className="relative max-w-2xl mx-auto space-y-12">
        <div className="absolute left-6 top-0 h-full w-0.5 bg-border -translate-x-1/2" aria-hidden="true"></div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="relative flex items-start gap-6">
            <Skeleton className="relative z-10 flex h-12 w-12 rounded-full" />
            <div className="pt-2 w-full">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-center">Could not load roadmap.</p>;
  }
  
  if (!roadmapSteps || roadmapSteps.length === 0) {
    return <p className="text-center text-muted-foreground">No roadmap steps to display yet.</p>;
  }

  return (
    <div className="relative max-w-2xl mx-auto">
      <div className="absolute left-6 top-0 h-full w-0.5 bg-border -translate-x-1/2" aria-hidden="true"></div>
      
      <div className="space-y-12">
        {roadmapSteps.map((step, index) => {
            const Icon = getIcon(step.icon);
            return (
                <div key={step.id} className="relative flex items-start gap-6 group">
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-card border-2 border-primary shadow-md transition-all duration-300 group-hover:scale-110 group-hover:border-accent">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors duration-300 group-hover:bg-accent">
                        <Icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                    </div>
                    </div>
                    <div className="pt-2">
                    <h3 className="font-headline text-xl font-bold text-primary">{`Step ${index + 1}: ${step.title}`}</h3>
                    <p className="mt-1 text-muted-foreground">{step.description}</p>
                    </div>
                </div>
            )}
        )}
      </div>
    </div>
  );
};

export default Roadmap;
