'use client';

import { useEffect } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useDoc,
  useFirebase,
  useMemoFirebase,
  setDocumentNonBlocking,
  initiateAnonymousSignIn,
} from '@/firebase';
import { doc } from 'firebase/firestore';
import { HomePageContent } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Save } from 'lucide-react';

const formSchema = z.object({
  heroHeadline: z.string().min(1, { message: 'Headline is required.' }),
  heroSubheadline: z.string().min(1, { message: 'Sub-headline is required.' }),
  heroBlueprintImageUrl: z.string().url({ message: 'Please enter a valid URL for the blueprint image.' }),
  heroRealImageUrl: z.string().url({ message: 'Please enter a valid URL for the final image.' }),
});

const defaultValues: HomePageContent = {
  heroHeadline: 'From Blueprint to Reality',
  heroSubheadline: 'Precision in design, excellence in execution. We bring your vision to life.',
  heroBlueprintImageUrl: 'https://images.unsplash.com/photo-1721244654346-9be0c0129e36?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw4fHxibHVlcHJpbnQlMjBhcmNoaXRlY3R1cmFsfGVufDB8fHx8MTc2OTYwODQwNnww&ixlib=rb-4.1.0&q=80&w=1080',
  heroRealImageUrl: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxtb2Rlcm4lMjBob3VzZXxlbnwwfHx8fDE3Njk1NzY5NDF8MA&ixlib=rb-4.1.0&q=80&w=1080',
};

const HomepageManagement = () => {
  const { firestore, auth, user } = useFirebase();
  const { toast } = useToast();

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading, error } = useDoc<HomePageContent>(homeContentRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    if (homeContent) {
      form.reset(homeContent);
    } else {
      form.reset(defaultValues);
    }
  }, [homeContent, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !auth || !user || !homeContentRef) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage content.' });
      if (auth) initiateAnonymousSignIn(auth);
      return;
    }

    setDocumentNonBlocking(homeContentRef, values, { merge: true });
    toast({ title: 'Homepage Content Updated', description: 'Your changes have been saved successfully.' });
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Manage Homepage Content</CardTitle>
          <CardDescription>
            Edit the content displayed on your homepage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-20 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
            </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <p className="text-destructive">Error loading homepage content: {error.message}</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Homepage Content</CardTitle>
        <CardDescription>
          Edit the main headline, sub-headline, and hero images displayed on your homepage.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="heroHeadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hero Headline</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="heroSubheadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hero Sub-headline</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="heroBlueprintImageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Blueprint Image URL</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="heroRealImageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Finished Project Image URL</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end pt-4">
              <Button type="submit">
                <Save className="mr-2" />
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default HomepageManagement;
