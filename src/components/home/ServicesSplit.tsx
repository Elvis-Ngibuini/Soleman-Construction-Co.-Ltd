'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Service } from '@/types';
import { getIcon } from '@/components/icons';

const ServicesSplit = () => {
  const firestore = useFirestore();

  const servicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'services'), orderBy('name'));
  }, [firestore]);

  const { data: services, isLoading, error } = useCollection<Service>(servicesQuery);

  if (isLoading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="flex flex-col text-center items-center p-6">
                    <Skeleton className="w-16 h-16 rounded-full mb-4" />
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6 mt-1" />
                </Card>
            ))}
        </div>
    );
  }

  if (error) {
    return <p className="text-center text-destructive">Could not load services.</p>;
  }

  if (!services || services.length === 0) {
    return <p className="text-center text-muted-foreground">No services are currently available.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {services.map((service) => {
        const Icon = getIcon(service.icon);
        return (
          <Card key={service.id} className="flex flex-col text-center items-center bg-card hover:shadow-xl transition-shadow duration-300 rounded-lg">
            <CardHeader>
              <div className="bg-primary/10 rounded-full p-4 inline-block">
                <Icon className="w-8 h-8 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="font-headline text-xl mb-2">{service.name}</CardTitle>
              <p className="text-muted-foreground text-sm">{service.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  );
};

export default ServicesSplit;
