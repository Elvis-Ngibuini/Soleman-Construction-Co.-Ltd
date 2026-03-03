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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Save, Upload, Layout, Image as ImageIcon, Sparkles } from 'lucide-react';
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
  const { firestore, auth, user, admin } = useFirebase();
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
    if (!firestore || !auth || !homeContentRef || !admin) {
      toast({ variant: 'destructive', title: 'Action Denied', description: 'Administrative clearance required.' });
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
      toast({ title: 'System Updated', description: 'Homepage content synchronized successfully.' });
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
        <Skeleton className="h-[200px] w-full rounded-3xl" />
        <Skeleton className="h-[400px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex items-center gap-6 mb-2">
        <div className="bg-accent/10 p-4 rounded-2xl">
            <Layout className="w-8 h-8 text-accent" />
        </div>
        <div>
          <h2 className="font-headline text-3xl text-primary font-bold tracking-tight">Interface Content</h2>
          <p className="text-muted-foreground text-lg">Manage public-facing brand messaging and visual entrance.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
          <Tabs defaultValue="hero" className="w-full">
            <TabsList className="flex w-full mb-10 h-auto gap-2 p-2 bg-muted/30 rounded-2xl overflow-x-auto">
              <TabsTrigger value="hero" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Hero Brand</TabsTrigger>
              <TabsTrigger value="services" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Services</TabsTrigger>
              <TabsTrigger value="projects" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Projects</TabsTrigger>
              <TabsTrigger value="roadmap" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Roadmap</TabsTrigger>
              <TabsTrigger value="reviews" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Reviews</TabsTrigger>
              <TabsTrigger value="contact" className="flex-1 py-4 px-8 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-headline">Contact</TabsTrigger>
            </TabsList>

            <TabsContent value="hero" className="space-y-6 animate-in fade-in duration-500">
              <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="p-10 pb-6 border-b border-primary/5">
                  <div className="flex items-center gap-4">
                     <ImageIcon className="w-6 h-6 text-accent" />
                     <CardTitle className="font-headline text-2xl">Hero Configuration</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-10 space-y-10">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <FormField control={form.control} name="heroHeadline" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Main Brand Statement</FormLabel>
                        <FormControl><Input {...field} className="h-14 rounded-xl bg-muted/20 border-none focus:ring-accent" disabled={isSubmitting} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="heroSubheadline" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Supporting Brand Ethos</FormLabel>
                        <FormControl><Textarea {...field} className="min-h-[120px] rounded-xl bg-muted/20 border-none focus:ring-accent" disabled={isSubmitting} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-10 pt-6">
                    <FormItem className="space-y-4">
                      <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Left Slide: Architectural Blueprint</FormLabel>
                      <label htmlFor="blueprint-upload" className="cursor-pointer block group">
                        <div className="relative aspect-video w-full rounded-3xl overflow-hidden border-4 border-white shadow-2xl transition-transform group-hover:scale-[1.02]">
                          {blueprintPreview ? (
                            <Image src={blueprintPreview} alt="Blueprint" fill className="object-cover" />
                          ) : (
                            <div className="flex flex-col items-center justify-center w-full h-full bg-muted/30">
                              <Upload className="w-10 h-10 text-muted-foreground" />
                              <span className="mt-4 text-sm font-bold text-muted-foreground">Select Blueprint</span>
                            </div>
                          )}
                        </div>
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="blueprint-upload" onChange={(e) => handleFileChange(e, setSelectedBlueprintFile, setBlueprintPreview)} disabled={isSubmitting} />
                      {isUploadingBlueprint && <Progress value={uploadProgressBlueprint} className="h-2 rounded-full" />}
                    </FormItem>

                    <FormItem className="space-y-4">
                      <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Right Slide: Realized Masterpiece</FormLabel>
                      <label htmlFor="real-image-upload" className="cursor-pointer block group">
                        <div className="relative aspect-video w-full rounded-3xl overflow-hidden border-4 border-white shadow-2xl transition-transform group-hover:scale-[1.02]">
                          {realImagePreview ? (
                            <Image src={realImagePreview} alt="Real project" fill className="object-cover" />
                          ) : (
                            <div className="flex flex-col items-center justify-center w-full h-full bg-muted/30">
                              <Upload className="w-10 h-10 text-muted-foreground" />
                              <span className="mt-4 text-sm font-bold text-muted-foreground">Select Photograph</span>
                            </div>
                          )}
                        </div>
                      </label>
                      <Input type="file" accept="image/*" className="hidden" id="real-image-upload" onChange={(e) => handleFileChange(e, setSelectedRealFile, setRealImagePreview)} disabled={isSubmitting} />
                      {isUploadingReal && <Progress value={uploadProgressReal} className="h-2 rounded-full" />}
                    </FormItem>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {['services', 'projects', 'roadmap', 'reviews', 'contact'].map((section) => (
              <TabsContent key={section} value={section} className="animate-in fade-in duration-500">
                <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-10 pb-6 border-b border-primary/5">
                    <CardTitle className="font-headline text-2xl capitalize">{section} Section Headers</CardTitle>
                  </CardHeader>
                  <CardContent className="p-10 space-y-8">
                    <FormField control={form.control} name={`${section}Headline` as any} render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Section Title</FormLabel>
                        <FormControl><Input {...field} className="h-14 rounded-xl bg-muted/20 border-none" /></FormControl>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`${section}Subheadline` as any} render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Section Narrative</FormLabel>
                        <FormControl><Textarea {...field} className="min-h-[120px] rounded-xl bg-muted/20 border-none" /></FormControl>
                      </FormItem>
                    )} />
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>

          <div className="flex justify-end sticky bottom-10 z-50">
            <Button 
              type="submit" 
              size="lg" 
              className="shadow-[0_20px_50px_rgba(255,102,0,0.3)] h-20 px-12 rounded-3xl bg-accent hover:bg-accent/90 text-xl font-headline transition-all hover:scale-105" 
              disabled={isSubmitting || isUploadingBlueprint || isUploadingReal}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                  Synchronizing...
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Save className="w-6 h-6" />
                  Publish Site Changes
                </div>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default HomepageManagement;