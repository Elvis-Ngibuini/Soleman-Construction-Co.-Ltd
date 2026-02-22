'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { RoadmapStep } from '@/types';
import { getIcon } from '@/components/icons';
import { Skeleton } from '../ui/skeleton';

const DUMMY_ROADMAP: RoadmapStep[] = [
  {
    id: 's1',
    title: 'Visionary Consultation',
    description: 'A deep dive into your lifestyle and aspirations to define the architectural brief for your dream home.',
    icon: 'FileText',
    order: 1,
  },
  {
    id: 's2',
    title: 'Architectural Blueprinting',
    description: 'Our award-winning designers craft bespoke plans that harmonize aesthetic luxury with structural precision.',
    icon: 'DraftingCompass',
    order: 2,
  },
  {
    id: 's3',
    title: 'Permits & Approvals',
    description: 'We handle the complexities of local authorities and zoning permits, ensuring a seamless path to construction.',
    icon: 'FileCheck',
    order: 3,
  },
  {
    id: 's4',
    title: 'Precision Construction',
    description: 'Expert execution using premium materials and cutting-edge engineering to bring the blueprint to life.',
    icon: 'HardHat',
    order: 4,
  },
  {
    id: 's5',
    title: 'Curated Finishes',
    description: 'Meticulous interior fit-outs and landscaping that reflect the highest standards of craftsmanship.',
    icon: 'Paintbrush',
    order: 5,
  },
  {
    id: 's6',
    title: 'The Key Handover',
    description: 'A final walkthrough and inspection followed by the official handover of your new masterwork.',
    icon: 'KeyRound',
    order: 6,
  },
];

const Roadmap = () => {
  const firestore = useFirestore();
  const roadmapQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'roadmap_steps'), orderBy('order'));
  }, [firestore]);

  const { data: dbSteps, isLoading, error } = useCollection<RoadmapStep>(roadmapQuery);

  const steps = (dbSteps && dbSteps.length > 0) ? dbSteps : DUMMY_ROADMAP;

  if (isLoading) {
    return (
      <div className="relative max-w-3xl mx-auto space-y-12">
        <div className="absolute left-7 md:left-8 top-0 h-full w-0.5 bg-border -translate-x-1/2" aria-hidden="true"></div>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="relative flex items-start gap-8">
            <Skeleton className="relative z-10 flex h-14 w-14 md:h-16 md:w-16 rounded-full" />
            <div className="pt-3 flex-1">
              <Skeleton className="h-8 w-1/2 mb-2" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-center py-10 font-medium font-body">Unable to load the process roadmap.</p>;
  }

  return (
    <div className="relative max-w-3xl mx-auto">
      {/* Elegant Vertical Line */}
      <div className="absolute left-7 md:left-8 top-0 h-full w-0.5 bg-gradient-to-b from-accent/50 via-border to-transparent -translate-x-1/2" aria-hidden="true"></div>
      
      <div className="space-y-16">
        {steps.map((step, index) => {
            const Icon = getIcon(step.icon);
            return (
                <div key={step.id} className="relative flex items-start gap-8 group">
                    {/* Circle Indicator */}
                    <div className="relative z-10 flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full bg-background border-2 border-primary/10 shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:border-accent">
                      <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-500 group-hover:bg-accent group-hover:shadow-lg">
                          <Icon className="h-5 w-5 md:h-6 md:w-6 transition-transform duration-700 group-hover:rotate-[360deg]" />
                      </div>
                      
                      {/* Floating Step Number Badge */}
                      <div className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[10px] font-bold h-6 w-6 rounded-full flex items-center justify-center border-2 border-background shadow-md">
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
