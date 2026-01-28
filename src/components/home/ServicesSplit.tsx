"use client";

import { DraftingCompass, HardHat, Paintbrush, Home } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Service = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const services: Service[] = [
  {
    icon: DraftingCompass,
    title: "Architectural Design",
    description: "From initial concepts and 3D models to detailed blueprints, we bring your vision to life with precision and creativity.",
  },
  {
    icon: HardHat,
    title: "General Contracting",
    description: "Our team manages every aspect of construction, ensuring quality craftsmanship, on-time delivery, and budget adherence.",
  },
  {
    icon: Paintbrush,
    title: "Renovations & Remodeling",
    description: "Transform your existing space. We handle everything from small updates to complete overhauls with minimal disruption.",
  },
  {
    icon: Home,
    title: "Turnkey Projects",
    description: "A complete 'plot-to-keys' solution. We manage design, approvals, construction, and finishing for a hassle-free experience.",
  },
];

const ServicesSplit = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {services.map((service) => (
        <Card key={service.title} className="flex flex-col text-center items-center bg-card hover:shadow-xl transition-shadow duration-300 rounded-lg">
          <CardHeader>
            <div className="bg-primary/10 rounded-full p-4 inline-block">
              <service.icon className="w-8 h-8 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <CardTitle className="font-headline text-xl mb-2">{service.title}</CardTitle>
            <p className="text-muted-foreground text-sm">{service.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ServicesSplit;
