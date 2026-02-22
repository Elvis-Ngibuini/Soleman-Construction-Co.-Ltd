"use client";

import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Project } from '@/types';
import { Skeleton } from '../ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getPlaceholderById = (id: string) => PlaceHolderImages.find(img => img.id === id);

const DUMMY_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'Luxury Villa, Karen',
    description: 'A 6-bedroom masterpiece blending contemporary design with tropical elegance.',
    imageUrl: getPlaceholderById('project_villa')?.imageUrl || '',
    imageHint: 'luxury villa'
  },
  {
    id: 'p2',
    title: 'Modern Office Hub, Westlands',
    description: 'A sustainable commercial space with cutting-edge architectural features.',
    imageUrl: getPlaceholderById('project_office')?.imageUrl || '',
    imageHint: 'modern office'
  },
  {
    id: 'p3',
    title: 'The Penthouse, Riverside',
    description: 'Exquisite interior craftsmanship meets panoramic city views.',
    imageUrl: getPlaceholderById('project_penthouse')?.imageUrl || '',
    imageHint: 'luxury interior'
  },
  {
    id: 'p4',
    title: 'Boutique Resort, Naivasha',
    description: 'Harmonizing luxury hospitality with the natural Rift Valley landscape.',
    imageUrl: getPlaceholderById('project_resort')?.imageUrl || '',
    imageHint: 'boutique resort'
  }
];

const ProjectGallery = () => {
  const { firestore } = useFirebase();
  
  const projectsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'projects'), orderBy('title'));
  }, [firestore]);

  const { data: dbProjects, isLoading, error } = useCollection<Project>(projectsQuery);

  const projects = (dbProjects && dbProjects.length > 0) ? dbProjects : DUMMY_PROJECTS;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="overflow-hidden rounded-none border-none shadow-none">
            <div className="relative h-96 w-full">
              <Skeleton className="w-full h-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive text-center py-10 font-medium">Unable to load our portfolio at this time.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {projects.map((project: Project) => (
        <Card 
          key={project.id} 
          className="overflow-hidden group rounded-none border-none shadow-xl hover:shadow-2xl transition-all duration-500 bg-transparent"
        >
          <div className="relative h-[28rem] w-full">
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              data-ai-hint={project.imageHint}
            />
            {/* Elegant Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
            
            {/* Content Container */}
            <div className="absolute inset-0 p-8 flex flex-col justify-end transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <div className="w-10 h-0.5 bg-accent mb-4 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              <h3 className="font-headline text-2xl font-bold text-white mb-2 leading-tight">
                {project.title}
              </h3>
              <p className="text-white/70 text-sm line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 font-body">
                {project.description}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ProjectGallery;