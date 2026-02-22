"use client";

import Image from 'next/image';
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Project } from '@/types';
import { Skeleton } from '../ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Maximize2, X } from 'lucide-react';
import { Button } from '../ui/button';

/**
 * Helper to retrieve a placeholder image object by its ID from the central library.
 */
const getPlaceholderById = (id: string) => PlaceHolderImages.find(img => img.id === id);

/**
 * Professional placeholder projects used when the database is empty.
 */
const DUMMY_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'The Azure Villa, Karen',
    description: 'A masterpiece of tropical modernism, featuring cantilevered terraces and integrated infinity pools. Designed for seamless indoor-outdoor living, this residence utilizes sustainable materials and cutting-edge cooling systems.',
    imageUrl: getPlaceholderById('project_villa')?.imageUrl || '',
    imageHint: 'luxury villa'
  },
  {
    id: 'p2',
    title: 'Onyx Corporate Hub',
    description: 'A state-of-the-art commercial landmark in Westlands, defined by its sustainable glass facade and gold-standard energy efficiency. This project redefined the Nairobi skyline with its bold geometric form and luxury amenities.',
    imageUrl: getPlaceholderById('project_office')?.imageUrl || '',
    imageHint: 'modern office'
  },
  {
    id: 'p3',
    title: 'The Penthouse Suite',
    description: 'An ultra-luxury interior renovation in Riverside, showcasing bespoke marble work, custom lighting, and automated systems. Every detail was curated to provide a sanctuary of sophistication above the city.',
    imageUrl: getPlaceholderById('project_penthouse')?.imageUrl || '',
    imageHint: 'luxury interior'
  },
  {
    id: 'p4',
    title: 'Serengeti Ridge Resort',
    description: 'Boutique hospitality architecture that harmonizes organic materials with high-end luxury living. This retreat offers an unparalleled connection to nature without compromising on modern comforts and architectural elegance.',
    imageUrl: getPlaceholderById('project_resort')?.imageUrl || '',
    imageHint: 'boutique resort'
  }
];

const ProjectGallery = () => {
  const { firestore } = useFirebase();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Fetch projects from Firestore if available
  const projectsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'projects'), orderBy('title'));
  }, [firestore]);

  const { data: dbProjects, isLoading, error } = useCollection<Project>(projectsQuery);

  // Use Firestore data if it exists, otherwise fall back to dummy projects
  const projects = (dbProjects && dbProjects.length > 0) ? dbProjects : DUMMY_PROJECTS;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="overflow-hidden rounded-none border-none shadow-none bg-muted">
            <div className="relative h-[32rem] w-full">
              <Skeleton className="w-full h-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive text-center py-10 font-medium font-body">Unable to load our portfolio at this time.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
      {projects.map((project: Project) => (
        <Card 
          key={project.id} 
          className="relative overflow-hidden group rounded-none border-none shadow-2xl transition-all duration-700 bg-primary/10 cursor-pointer"
          onClick={() => setSelectedProject(project)}
        >
          {/* Main Project Image with Parallax-like Zoom */}
          <div className="relative h-[32rem] w-full overflow-hidden">
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
              data-ai-hint={project.imageHint}
            />
            
            {/* Sophisticated Dual Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary/90 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            {/* Elegant Accent Border (reveals on hover) */}
            <div className="absolute inset-4 border border-accent/30 opacity-0 group-hover:opacity-100 transition-all duration-700 scale-105 group-hover:scale-100" />
            
            {/* Content Container */}
            <div className="absolute inset-0 p-10 flex flex-col justify-end transform translate-y-6 group-hover:translate-y-0 transition-transform duration-700 ease-out">
              {/* Animated Gold Divider */}
              <div className="w-12 h-0.5 bg-accent mb-6 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left" />
              
              <h3 className="font-headline text-2xl md:text-3xl font-bold text-white mb-3 leading-tight tracking-tight">
                {project.title}
              </h3>
              
              <p className="text-white/80 text-sm md:text-base line-clamp-3 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100 font-body leading-relaxed max-w-xs">
                {project.description}
              </p>
              
              {/* Subtle "View Project" CTA that appears on hover */}
              <div className="mt-8 flex items-center gap-2 text-accent text-[10px] font-bold uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-300">
                Explore Project
                <Maximize2 className="w-3 h-3" />
              </div>
            </div>
          </div>
        </Card>
      ))}

      {/* Immersive Project Exploration Dialog */}
      <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent className="max-w-6xl p-0 overflow-hidden bg-primary border-none shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 h-full min-h-[500px]">
            {/* Image Section */}
            <div className="relative w-full h-[400px] lg:h-full">
              {selectedProject && (
                <Image
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  fill
                  className="object-cover"
                  priority
                />
              )}
            </div>

            {/* Content Section */}
            <div className="p-10 md:p-16 flex flex-col justify-center bg-primary text-primary-foreground relative">
              <DialogHeader className="mb-8">
                <div className="w-16 h-1 bg-accent mb-8" />
                <DialogTitle className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tighter text-white">
                  {selectedProject?.title}
                </DialogTitle>
                <div className="text-accent/80 font-bold uppercase tracking-[0.3em] text-[10px] mt-4">
                  Architectural Landmark
                </div>
              </DialogHeader>
              
              <DialogDescription className="text-lg md:text-xl text-primary-foreground/70 leading-relaxed font-body mb-12">
                {selectedProject?.description}
              </DialogDescription>

              <div className="flex flex-wrap gap-4 mt-auto">
                <Button className="bg-accent hover:bg-accent/90 text-white font-headline h-12 px-8 text-lg rounded-none transition-all hover:scale-105">
                  Request Information
                </Button>
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 font-headline h-12 px-8 text-lg rounded-none">
                  Download Brochure
                </Button>
              </div>

              {/* Close Button UI override if desired, but Dialog already has one */}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectGallery;