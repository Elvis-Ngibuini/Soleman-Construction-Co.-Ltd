"use client";

import Image from 'next/image';
import { PlaceHolderImages, ImagePlaceholder } from '@/lib/placeholder-images';
import { Card } from '@/components/ui/card';

const ProjectGallery = () => {
  const projects = PlaceHolderImages.filter(img => img.id.startsWith('project_'));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {projects.map((project: ImagePlaceholder) => (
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
              <h3 className="text-xl font-bold tracking-tight">{project.description}</h3>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ProjectGallery;
