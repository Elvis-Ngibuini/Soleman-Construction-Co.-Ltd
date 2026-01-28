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

const formSchema = z.object({
  heroHeadline: z.string().min(1, { message: 'Headline is required.' }),
  heroSubheadline: z.string().min(1, { message: 'Sub-headline is required.' }),
});

const defaultValues: Partial<HomePageContent> = {
  heroHeadline: 'From Blueprint to Reality',
  heroSubheadline: 'Precision in design, excellence in execution. We bring your vision to life.',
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
      form.reset(homeContent);
      setBlueprintPreview(homeContent.heroBlueprintImageUrl);
      setRealImagePreview(homeContent.heroRealImageUrl);
    } else {
      form.reset(defaultValues as any);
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
             <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-40 w-full" /></div>
                <div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-40 w-full" /></div>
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
                    <Input {...field} disabled={isSubmitting} />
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
                    <Textarea {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-8 pt-4">
              {/* Blueprint Image Upload */}
              <FormItem>
                <FormLabel>Blueprint Image</FormLabel>
                <FormControl>
                  <Input type="file" accept="image/*" className="hidden" id="blueprint-upload" onChange={(e) => handleFileChange(e, setSelectedBlueprintFile, setBlueprintPreview)} disabled={isSubmitting} />
                </FormControl>
                <label htmlFor="blueprint-upload" className="cursor-pointer">
                    {blueprintPreview ? (
                        <Image src={blueprintPreview} alt="Blueprint preview" width={500} height={300} className="rounded-md object-cover aspect-video border" />
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg">
                           <Upload className="w-8 h-8 text-muted-foreground" />
                           <span className="mt-2 text-sm text-muted-foreground">Click to upload image</span>
                        </div>
                    )}
                </label>
                {isUploadingBlueprint && <Progress value={uploadProgressBlueprint} className="w-full mt-2" />}
              </FormItem>

              {/* Real Image Upload */}
              <FormItem>
                <FormLabel>Finished Project Image</FormLabel>
                <FormControl>
                    <Input type="file" accept="image/*" className="hidden" id="real-image-upload" onChange={(e) => handleFileChange(e, setSelectedRealFile, setRealImagePreview)} disabled={isSubmitting} />
                </FormControl>
                 <label htmlFor="real-image-upload" className="cursor-pointer">
                    {realImagePreview ? (
                        <Image src={realImagePreview} alt="Real image preview" width={500} height={300} className="rounded-md object-cover aspect-video border" />
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg">
                           <Upload className="w-8 h-8 text-muted-foreground" />
                           <span className="mt-2 text-sm text-muted-foreground">Click to upload image</span>
                        </div>
                    )}
                </label>
                {isUploadingReal && <Progress value={uploadProgressReal} className="w-full mt-2" />}
              </FormItem>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting || isUploadingBlueprint || isUploadingReal}>
                <Save className="mr-2" />
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default HomepageManagement;
