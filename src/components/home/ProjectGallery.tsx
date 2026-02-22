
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
import { Maximize2, MapPin, Calendar, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';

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
    description: 'A masterpiece of tropical modernism, featuring cantilevered terraces and integrated infinity pools. Designed for seamless indoor-outdoor living, this residence utilizes sustainable materials and cutting-edge cooling systems. The architectural language speaks to the surrounding lush landscapes of Karen.',
    imageUrl: getPlaceholderById('project_villa')?.imageUrl || '',
    imageHint: 'luxury villa',
    location: 'Karen, Nairobi',
    timeline: '18 Months',
    status: 'Handed Over'
  },
  {
    id: 'p2',
    title: 'Onyx Corporate Hub',
    description: 'A state-of-the-art commercial landmark in Westlands, defined by its sustainable glass facade and gold-standard energy efficiency. This project redefined the Nairobi skyline with its bold geometric form and luxury amenities, providing a 21st-century workspace for global enterprises.',
    imageUrl: getPlaceholderById('project_office')?.imageUrl || '',
    imageHint: 'modern office',
    location: 'Westlands, Nairobi',
    timeline: '24 Months',
    status: 'Completed'
  },
  {
    id: 'p3',
    title: 'The Penthouse Suite',
    description: 'An ultra-luxury interior renovation in Riverside, showcasing bespoke marble work, custom lighting, and automated systems. Every detail was curated to provide a sanctuary of sophistication above the city, blending minimalist aesthetics with peak functional luxury.',
    imageUrl: getPlaceholderById('project_penthouse')?.imageUrl || '',
    imageHint: 'luxury interior',
    location: 'Riverside, Nairobi',
    timeline: '8 Months',
    status: 'Handed Over'
  },
  {
    id: 'p4',
    title: 'Serengeti Ridge Resort',
    description: 'Boutique hospitality architecture that harmonizes organic materials with high-end luxury living. This retreat offers an unparalleled connection to nature without compromising on modern comforts, featuring expansive glass walls and native stone construction.',
    imageUrl: getPlaceholderById('project_resort')?.imageUrl || '',
    imageHint: 'boutique resort',
    location: 'Naivasha, Kenya',
    timeline: '36 Months',
    status: 'Grand Opening'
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
          <div className="relative h-[32rem] w-full overflow-hidden">
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
              data-ai-hint={project.imageHint}
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary/90 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="absolute inset-4 border border-accent/30 opacity-0 group-hover:opacity-100 transition-all duration-700 scale-105 group-hover:scale-100" />
            
            <div className="absolute inset-0 p-10 flex flex-col justify-end transform translate-y-6 group-hover:translate-y-0 transition-transform duration-700 ease-out">
              <div className="w-12 h-0.5 bg-accent mb-6 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left" />
              
              <h3 className="font-headline text-2xl md:text-3xl font-bold text-white mb-3 leading-tight tracking-tight">
                {project.title}
              </h3>
              
              <p className="text-white/80 text-sm md:text-base line-clamp-3 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100 font-body leading-relaxed max-w-xs">
                {project.description}
              </p>
              
              <div className="mt-8 flex items-center gap-2 text-accent text-[10px] font-bold uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-300">
                Explore Project
                <Maximize2 className="w-3 h-3" />
              </div>
            </div>
          </div>
        </Card>
      ))}

      <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent className="max-w-6xl p-0 overflow-hidden bg-background border-none shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 h-full min-h-[600px]">
            {/* Image Section */}
            <div className="relative w-full h-[350px] lg:h-full">
              {selectedProject && (
                <>
                  <Image
                    src={selectedProject.imageUrl}
                    alt={selectedProject.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-primary/20" />
                </>
              )}
            </div>

            {/* Content Section */}
            <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-start bg-white text-primary overflow-y-auto max-h-[90vh] lg:max-h-full">
              {/* Back Button */}
              <Button 
                variant="ghost" 
                className="w-fit -ml-4 mb-8 text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group/back"
                onClick={() => setSelectedProject(null)}
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover/back:-translate-x-1" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Back to Gallery</span>
              </Button>

              <DialogHeader className="mb-8">
                <div className="w-16 h-1 bg-accent mb-8" />
                <DialogTitle className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold leading-tight tracking-tighter text-primary">
                  {selectedProject?.title}
                </DialogTitle>
                <div className="flex items-center gap-4 mt-4">
                   <div className="text-accent font-bold uppercase tracking-[0.2em] text-[10px]">
                    Architectural Excellence
                   </div>
                   <Separator orientation="vertical" className="h-3 bg-border" />
                   <div className="text-muted-foreground text-[10px] font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {selectedProject?.location || 'Nairobi, Kenya'}
                   </div>
                </div>
              </DialogHeader>
              
              <DialogDescription className="text-base md:text-lg text-muted-foreground leading-relaxed font-body mb-10">
                {selectedProject?.description}
              </DialogDescription>

              <div className="grid grid-cols-2 gap-8 mb-12">
                <div className="space-y-1">
                   <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
                      <Calendar className="w-3 h-3 text-accent" />
                      Timeline
                   </div>
                   <div className="text-sm text-muted-foreground">{selectedProject?.timeline || 'Contact for details'}</div>
                </div>
                <div className="space-y-1">
                   <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3 text-accent" />
                      Status
                   </div>
                   <div className="text-sm text-muted-foreground">{selectedProject?.status || 'Active'}</div>
                </div>
              </div>

              <div className="mt-auto pt-8 border-t border-border flex flex-wrap gap-4">
                <Button className="bg-primary hover:bg-primary/90 text-white font-headline h-12 px-8 text-base rounded-none transition-all group">
                  Request Information
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/5 font-headline h-12 px-8 text-base rounded-none">
                  Download Brochure
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectGallery;
