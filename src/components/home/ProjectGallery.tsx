"use client";

import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Project } from '@/types';
import { Skeleton } from '../ui/skeleton';

const ProjectGallery = () => {
  const { firestore } = useFirebase();
  
  const projectsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'projects'), orderBy('title'));
  }, [firestore]);

  const { data: projects, isLoading, error } = useCollection<Project>(projectsQuery);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="overflow-hidden group rounded-lg shadow-lg">
            <div className="relative h-80 w-full">
              <Skeleton className="w-full h-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive text-center">Could not load projects.</p>;
  }
  
  if (!projects || projects.length === 0) {
    return <p className="text-center text-muted-foreground">No projects to display yet.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {projects.map((project: Project) => (
        <Card key={project.id} className="overflow-hidden group rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300">
          <div className="relative h-80 w-full">
            <Image
              src={project.imageUrl}
              alt={project.description}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              data-ai-hint={project.imageHint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 text-white">
              <h3 className="text-xl font-bold tracking-tight">{project.title}</h3>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ProjectGallery;
