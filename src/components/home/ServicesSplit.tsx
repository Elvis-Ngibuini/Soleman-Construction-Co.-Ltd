'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Service } from '@/types';
import { getIcon } from '@/components/icons';

const DUMMY_SERVICES: Service[] = [
  {
    id: '1',
    name: 'Architecture & Design',
    description: 'Bespoke architectural solutions that blend aesthetic elegance with functional precision.',
    icon: 'DraftingCompass',
  },
  {
    id: '2',
    name: 'Construction & Execution',
    description: 'High-end residential and commercial building services delivered with uncompromising quality.',
    icon: 'HardHat',
  },
  {
    id: '3',
    name: 'Interior Design',
    description: 'Curated interior spaces that reflect luxury, comfort, and the unique personality of our clients.',
    icon: 'Paintbrush',
  },
  {
    id: '4',
    name: 'Project Management',
    description: 'Comprehensive oversight from site acquisition to keys, ensuring timely and on-budget delivery.',
    icon: 'Building',
  },
];

const ServicesSplit = () => {
  const firestore = useFirestore();

  const servicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'services'), orderBy('name'));
  }, [firestore]);

  const { data: dbServices, isLoading, error } = useCollection<Service>(servicesQuery);

  // Use DB services if they exist, otherwise fallback to dummy data for presentation
  const services = (dbServices && dbServices.length > 0) ? dbServices : DUMMY_SERVICES;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="flex flex-col text-center items-center p-6 border-none shadow-none">
            <Skeleton className="w-20 h-20 rounded-full mb-6" />
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6 mt-2" />
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-destructive">Could not load services.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {services.map((service) => {
        const Icon = getIcon(service.icon);
        return (
          <Card 
            key={service.id} 
            className="flex flex-col text-center items-center bg-card hover:shadow-2xl transition-all duration-500 border-none group relative overflow-hidden pt-8 pb-6 px-6"
          >
            {/* Elegant Accent Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-accent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
            
            <CardHeader className="p-0 mb-6">
              <div className="bg-primary/5 rounded-full p-6 transition-colors duration-500 group-hover:bg-accent/10">
                <Icon className="w-10 h-10 text-primary transition-colors duration-500 group-hover:text-accent" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <CardTitle className="font-headline text-2xl mb-4 text-primary group-hover:text-accent transition-colors duration-500">
                {service.name}
              </CardTitle>
              <p className="text-muted-foreground leading-relaxed text-sm lg:text-base">
                {service.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  );
};

export default ServicesSplit;