'use client';

import { useEffect, useMemo, useState } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useDoc,
  useFirebase,
  useMemoFirebase,
  setDocumentNonBlocking,
  initiateAnonymousSignIn,
  useFirebaseApp,
} from '@/firebase';
import { doc } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { HomePageContent } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
import { Save, Upload } from 'lucide-react';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const formSchema = z.object({
  heroHeadline: z.string().min(1, { message: 'Headline is required.' }),
  heroSubheadline: z.string().min(1, { message: 'Sub-headline is required.' }),
  servicesHeadline: z.string().optional(),
  servicesSubheadline: z.string().optional(),
  projectsHeadline: z.string().optional(),
  projectsSubheadline: z.string().optional(),
  roadmapHeadline: z.string().optional(),
  roadmapSubheadline: z.string().optional(),
  reviewsHeadline: z.string().optional(),
  reviewsSubheadline: z.string().optional(),
  contactHeadline: z.string().optional(),
  contactSubheadline: z.string().optional(),
});

const defaultValues: Partial<HomePageContent> = {
  heroHeadline: 'From Blueprint to Reality',
  heroSubheadline: 'Precision in design, excellence in execution. We bring your vision to life.',
  servicesHeadline: 'Our Premium Services',
  servicesSubheadline: 'From visionary architecture to meticulous execution, we provide comprehensive solutions tailored to the most discerning tastes.',
  projectsHeadline: 'Featured Projects',
  projectsSubheadline: 'A showcase of our most prestigious architectural achievements and construction masterpieces across Nairobi and beyond.',
  roadmapHeadline: 'Our Plot-to-Keys Roadmap',
  roadmapSubheadline: 'A meticulous and structured process that ensures every detail of your vision is captured and executed to perfection.',
  reviewsHeadline: 'What Our Clients Say',
  reviewsSubheadline: 'We take immense pride in the lasting relationships we build with our discerning clients through excellence and transparency.',
  contactHeadline: 'Get in Touch',
  contactSubheadline: 'Have a question or a project in mind? Drop us a line. We\'d love to hear from you.',
};

const HomepageManagement = () => {
  const { firestore, auth, user } = useFirebase();
  const firebaseApp = useFirebaseApp();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for blueprint image upload
  const [isUploadingBlueprint, setIsUploadingBlueprint] = useState(false);
  const [uploadProgressBlueprint, setUploadProgressBlueprint] = useState(0);
  const [blueprintPreview, setBlueprintPreview] = useState<string | null>(null);
  const [selectedBlueprintFile, setSelectedBlueprintFile] = useState<File | null>(null);

  // State for real image upload
  const [isUploadingReal, setIsUploadingReal] = useState(false);
  const [uploadProgressReal, setUploadProgressReal] = useState(0);
  const [realImagePreview, setRealImagePreview] = useState<string | null>(null);
  const [selectedRealFile, setSelectedRealFile] = useState<File | null>(null);

  const storage = useMemo(() => getStorage(firebaseApp), [firebaseApp]);

  const homeContentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'site_content', 'home');
  }, [firestore]);

  const { data: homeContent, isLoading, error } = useDoc<HomePageContent>(homeContentRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues as any,
  });

  useEffect(() => {
    if (homeContent) {
      form.reset({
        ...defaultValues,
        ...homeContent,
      });
      setBlueprintPreview(homeContent.heroBlueprintImageUrl || null);
      setRealImagePreview(homeContent.heroRealImageUrl || null);
    }
  }, [homeContent, form]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void,
    previewSetter: (url: string | null) => void
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setter(file);
      previewSetter(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (
    file: File,
    path: string,
    progressSetter: (p: number) => void,
    uploadingSetter: (is: boolean) => void
  ): Promise<string> => {
    uploadingSetter(true);
    progressSetter(0);
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          progressSetter(progress);
        },
        (error) => {
          console.error("Upload failed:", error);
          uploadingSetter(false);
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          uploadingSetter(false);
          resolve(downloadURL);
        }
      );
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !auth || !user || !homeContentRef) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage content.' });
      if (auth) initiateAnonymousSignIn(auth);
      return;
    }
    
    setIsSubmitting(true);

    try {
      let blueprintUrl = homeContent?.heroBlueprintImageUrl || '';
      let realUrl = homeContent?.heroRealImageUrl || '';

      if (selectedBlueprintFile) {
        blueprintUrl = await uploadImage(selectedBlueprintFile, 'homepage', setUploadProgressBlueprint, setIsUploadingBlueprint);
      }
      if (selectedRealFile) {
        realUrl = await uploadImage(selectedRealFile, 'homepage', setUploadProgressReal, setIsUploadingReal);
      }

      const finalContent = {
        ...values,
        heroBlueprintImageUrl: blueprintUrl,
        heroRealImageUrl: realUrl,
      };

      setDocumentNonBlocking(homeContentRef, finalContent, { merge: true });
      toast({ title: 'Homepage Content Updated', description: 'Your changes have been saved successfully.' });
      setSelectedBlueprintFile(null);
      setSelectedRealFile(null);

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Update Failed', description: error.message || 'Could not save homepage content.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive">Error loading homepage content: {error.message}</p>;
  }

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Tabs defaultValue="hero" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-6 mb-8 h-auto">
              <TabsTrigger value="hero">Hero</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
            </TabsList>

            <TabsContent value="hero">
              <Card>
                <CardHeader>
                  <CardTitle>Hero Section</CardTitle>
                  <CardDescription>Main visuals and headline for the page entrance.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField control={form.control} name="heroHeadline" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Headline</FormLabel>
                      <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="heroSubheadline" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sub-headline</FormLabel>
                      <FormControl><Textarea {...field} disabled={isSubmitting} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid md:grid-cols-2 gap-8 pt-4">
                    <FormItem>
                      <FormLabel>Blueprint Image</FormLabel>
                      <label htmlFor="blueprint-upload" className="cursor-pointer block">
                        {blueprintPreview ? (
                          <div className="relative aspect-video w-full rounded-md overflow-hidden border">
                            <Image src={blueprintPreview} alt="Blueprint" fill className="object-cover" />
                          </div>
                        ) : <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg"><Upload className="w-8 h-8 text-muted-foreground" /><span className="mt-2 text-sm text-muted-foreground">Upload blueprint image</span></div>}
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="blueprint-upload" onChange={(e) => handleFileChange(e, setSelectedBlueprintFile, setBlueprintPreview)} disabled={isSubmitting} />
                      {isUploadingBlueprint && <Progress value={uploadProgressBlueprint} className="w-full mt-2" />}
                    </FormItem>
                    <FormItem>
                      <FormLabel>Finished Project Image</FormLabel>
                      <label htmlFor="real-image-upload" className="cursor-pointer block">
                        {realImagePreview ? (
                          <div className="relative aspect-video w-full rounded-md overflow-hidden border">
                            <Image src={realImagePreview} alt="Real project" fill className="object-cover" />
                          </div>
                        ) : <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg"><Upload className="w-8 h-8 text-muted-foreground" /><span className="mt-2 text-sm text-muted-foreground">Upload finished photo</span></div>}
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="real-image-upload" onChange={(e) => handleFileChange(e, setSelectedRealFile, setRealImagePreview)} disabled={isSubmitting} />
                      {isUploadingReal && <Progress value={uploadProgressReal} className="w-full mt-2" />}
                    </FormItem>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services">
              <Card>
                <CardHeader><CardTitle>Services Section Text</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="servicesHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="servicesSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Subheadline</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="projects">
              <Card>
                <CardHeader><CardTitle>Projects Section Text</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="projectsHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="projectsSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Subheadline</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="roadmap">
              <Card>
                <CardHeader><CardTitle>Roadmap Section Text</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="roadmapHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="roadmapSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Subheadline</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews">
              <Card>
                <CardHeader><CardTitle>Reviews Section Text</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="reviewsHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="reviewsSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Subheadline</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contact">
              <Card>
                <CardHeader><CardTitle>Contact Section Text</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="contactHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Headline</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="contactSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Subheadline</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end sticky bottom-4 z-50">
            <Button type="submit" size="lg" className="shadow-2xl h-14 px-8" disabled={isSubmitting || isUploadingBlueprint || isUploadingReal}>
              <Save className="mr-2" />
              {isSubmitting ? 'Saving...' : 'Save All Homepage Content'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default HomepageManagement;
