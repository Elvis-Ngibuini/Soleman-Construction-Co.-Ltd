
'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HomePageContent } from '@/types';
import ProjectGallery from './ProjectGallery';
import { Skeleton } from '../ui/skeleton';

const ProjectsSection = () => {
  const { firestore } = useFirebase();

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading } = useDoc<HomePageContent>(homeContentRef);

  const headline = homeContent?.projectsHeadline || 'Featured Projects';
  const subheadline = homeContent?.projectsSubheadline || 'A showcase of our most prestigious architectural achievements and construction masterpieces across Nairobi and beyond.';

  return (
    <section id="projects" className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
            Portfolio of Distinction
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
        <ProjectGallery />
      </div>
    </section>
  );
};

export default ProjectsSection;
