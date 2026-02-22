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

  const [isUploadingBlueprint, setIsUploadingBlueprint] = useState(false);
  const [uploadProgressBlueprint, setUploadProgressBlueprint] = useState(0);
  const [blueprintPreview, setBlueprintPreview] = useState<string | null>(null);
  const [selectedBlueprintFile, setSelectedBlueprintFile] = useState<File | null>(null);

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
    if (!firestore || !auth || !homeContentRef) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firebase connection lost.' });
      return;
    }
    
    if (!user) {
      initiateAnonymousSignIn(auth);
      toast({ title: 'Authentication Required', description: 'Signing you in to save changes...' });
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
      toast({ title: 'Success', description: 'Homepage content synchronized across all pages.' });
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
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-8 h-auto gap-2 p-2 bg-muted/50">
              <TabsTrigger value="hero" className="py-3">Hero Section</TabsTrigger>
              <TabsTrigger value="services" className="py-3">Services</TabsTrigger>
              <TabsTrigger value="projects" className="py-3">Projects</TabsTrigger>
              <TabsTrigger value="roadmap" className="py-3">Roadmap</TabsTrigger>
              <TabsTrigger value="reviews" className="py-3">Reviews</TabsTrigger>
              <TabsTrigger value="contact" className="py-3">Contact</TabsTrigger>
            </TabsList>

            <TabsContent value="hero">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl">Hero Section</CardTitle>
                  <CardDescription>Manage the main entrance visuals and core brand messaging.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField control={form.control} name="heroHeadline" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Main Headline</FormLabel>
                      <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="heroSubheadline" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supporting Sub-headline</FormLabel>
                      <FormControl><Textarea {...field} disabled={isSubmitting} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid md:grid-cols-2 gap-8 pt-4">
                    <FormItem>
                      <FormLabel>Blueprint Visual (Left Slide)</FormLabel>
                      <label htmlFor="blueprint-upload" className="cursor-pointer block">
                        {blueprintPreview ? (
                          <div className="relative aspect-video w-full rounded-md overflow-hidden border shadow-inner">
                            <Image src={blueprintPreview} alt="Blueprint" fill className="object-cover" />
                          </div>
                        ) : <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg bg-muted/30"><Upload className="w-8 h-8 text-muted-foreground" /><span className="mt-2 text-sm text-muted-foreground">Upload blueprint image</span></div>}
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="blueprint-upload" onChange={(e) => handleFileChange(e, setSelectedBlueprintFile, setBlueprintPreview)} disabled={isSubmitting} />
                      {isUploadingBlueprint && <Progress value={uploadProgressBlueprint} className="w-full mt-2" />}
                    </FormItem>
                    <FormItem>
                      <FormLabel>Finished Project Visual (Right Slide)</FormLabel>
                      <label htmlFor="real-image-upload" className="cursor-pointer block">
                        {realImagePreview ? (
                          <div className="relative aspect-video w-full rounded-md overflow-hidden border shadow-inner">
                            <Image src={realImagePreview} alt="Real project" fill className="object-cover" />
                          </div>
                        ) : <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg bg-muted/30"><Upload className="w-8 h-8 text-muted-foreground" /><span className="mt-2 text-sm text-muted-foreground">Upload finished photo</span></div>}
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="real-image-upload" onChange={(e) => handleFileChange(e, setSelectedRealFile, setRealImagePreview)} disabled={isSubmitting} />
                      {isUploadingReal && <Progress value={uploadProgressReal} className="w-full mt-2" />}
                    </FormItem>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services">
              <Card className="border-none shadow-lg">
                <CardHeader><CardTitle className="font-headline text-2xl">Services Header</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="servicesHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="servicesSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Description</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="projects">
              <Card className="border-none shadow-lg">
                <CardHeader><CardTitle className="font-headline text-2xl">Projects Header</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="projectsHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="projectsSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Description</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="roadmap">
              <Card className="border-none shadow-lg">
                <CardHeader><CardTitle className="font-headline text-2xl">Roadmap Header</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="roadmapHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="roadmapSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Description</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews">
              <Card className="border-none shadow-lg">
                <CardHeader><CardTitle className="font-headline text-2xl">Reviews Header</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="reviewsHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="reviewsSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Description</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contact">
              <Card className="border-none shadow-lg">
                <CardHeader><CardTitle className="font-headline text-2xl">Contact Header</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="contactHeadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="contactSubheadline" render={({ field }) => (
                    <FormItem><FormLabel>Section Description</FormLabel><FormControl><Textarea {...field} /></FormControl></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end sticky bottom-6 z-50">
            <Button type="submit" size="lg" className="shadow-2xl h-16 px-10 rounded-full bg-primary hover:bg-primary/90 text-lg font-headline" disabled={isSubmitting || isUploadingBlueprint || isUploadingReal}>
              <Save className="mr-2 h-5 w-5" />
              {isSubmitting ? 'Synchronizing...' : 'Save Site Changes'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default HomepageManagement;
