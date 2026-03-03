'use client';

import { useState, useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useFirebase,
  useFirebaseApp,
  useCollection,
  useMemoFirebase,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
  initiateAnonymousSignIn,
} from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Project } from '@/types';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { PlusCircle, Trash2, Edit, Upload, Sparkles, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import { enhanceProjectDescription } from '@/ai/flows/enhance-project-description';

const formSchema = z.object({
  title: z.string().min(3, { message: 'Project title must be at least 3 characters.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  imageHint: z.string().optional(),
  location: z.string().optional(),
  status: z.string().optional(),
  timeline: z.string().optional(),
});

const ProjectManagement = () => {
  const { firestore, auth, user } = useFirebase();
  const firebaseApp = useFirebaseApp();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const storage = useMemo(() => getStorage(firebaseApp), [firebaseApp]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: '', description: '', imageHint: '', location: '', status: '', timeline: '' },
  });

  const projectsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'projects'), orderBy('title'));
  }, [firestore]);

  const { data: projects, isLoading, error } = useCollection<Project>(projectsQuery);
  
  const resetFormState = () => {
    form.reset({ title: '', description: '', imageHint: '', location: '', status: '', timeline: '' });
    setEditingProject(null);
    setIsUploading(false);
    setUploadProgress(0);
    setImagePreview(null);
    setSelectedFile(null);
  }

  const handleAddNew = () => {
    resetFormState();
    setDialogOpen(true);
  };

  const handleEdit = (project: Project) => {
    resetFormState();
    setEditingProject(project);
    form.reset({
      title: project.title,
      description: project.description,
      imageHint: project.imageHint || '',
      location: project.location || '',
      status: project.status || '',
      timeline: project.timeline || '',
    });
    if(project.imageUrl) {
      setImagePreview(project.imageUrl);
    }
    setDialogOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAiEnhance = async () => {
    const title = form.getValues('title');
    const currentDesc = form.getValues('description');

    if (!title || title.length < 3) {
      toast({
        variant: 'destructive',
        title: 'Title Required',
        description: 'Please enter a project title first so the AI has context.',
      });
      return;
    }

    setIsEnhancing(true);
    try {
      const result = await enhanceProjectDescription({ title, notes: currentDesc });
      form.setValue('description', result.description, { shouldDirty: true });
      toast({
        title: 'Description Enhanced',
        description: 'Gemini has refined your project description for a more premium feel.',
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'AI Enhancement Failed',
        description: err.message || 'The AI service is temporarily unavailable.',
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDelete = (projectId: string) => {
    if (!firestore || !auth || !user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage projects.' });
        if(auth) initiateAnonymousSignIn(auth);
        return;
    }
    deleteDocumentNonBlocking(doc(firestore, 'projects', projectId));
    toast({ title: 'Project Deleted', description: 'The project has been successfully removed.' });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !auth || !user || !storage) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage projects.' });
        if(auth) initiateAnonymousSignIn(auth);
        return;
    }
    
    let imageUrl = editingProject?.imageUrl;

    if (selectedFile) {
        setIsUploading(true);
        const filePath = `projects/${Date.now()}_${selectedFile.name}`;
        const storageRef = ref(storage, filePath);
        const uploadTask = uploadBytesResumable(storageRef, selectedFile);

        try {
            imageUrl = await new Promise<string>((resolve, reject) => {
                uploadTask.on('state_changed',
                    (snapshot) => setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
                    (error) => {
                        console.error("Upload Error:", error);
                        toast({ variant: "destructive", title: "Image upload failed", description: error.message });
                        reject(error);
                    },
                    async () => {
                        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                        resolve(downloadURL);
                    }
                );
            });
        } catch (error) {
            setIsUploading(false);
            return; 
        }
        setIsUploading(false);
    }

    if (!imageUrl) {
        toast({ variant: 'destructive', title: 'Image Required', description: 'Please upload an image for the project.' });
        return;
    }

    const projectData = {
      ...values,
      imageUrl: imageUrl,
    };

    if (editingProject) {
      const projectRef = doc(firestore, 'projects', editingProject.id);
      setDocumentNonBlocking(projectRef, projectData, { merge: true });
      toast({ title: 'Project Updated', description: 'The project has been successfully updated.' });
    } else {
      const projectsCollection = collection(firestore, 'projects');
      addDocumentNonBlocking(projectsCollection, projectData);
      toast({ title: 'Project Added', description: 'The new project has been created.' });
    }

    setDialogOpen(false);
    resetFormState();
  }

  if (error) {
    return <p className="text-destructive">Error loading projects: {error.message}</p>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Manage Projects</CardTitle>
          <CardDescription>
            Add, edit, or delete the projects in your portfolio gallery.
          </CardDescription>
        </div>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2" />
          Add Project
        </Button>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-16 w-16 rounded-md" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : projects && projects.length > 0 ? (
                projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <Image src={project.imageUrl} alt={project.title} width={64} height={64} className="rounded-md object-cover" />
                    </TableCell>
                    <TableCell className="font-medium">{project.title}</TableCell>
                    <TableCell className="text-muted-foreground">{project.location || 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(project)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(project.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No projects found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableCaption>A list of your projects.</TableCaption>
          </Table>
        </div>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={(isOpen) => { if (!isUploading) setDialogOpen(isOpen) }}>
        <DialogContent className="sm:max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </DialogTitle>
            <DialogDescription>
                {editingProject ? 'Update the details for this project.' : 'Enter the details for the new project.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Title</FormLabel>
                      <FormControl><Input placeholder="e.g., Luxury Villa, Karen" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl><Input placeholder="e.g., Karen, Nairobi" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <FormControl><Input placeholder="e.g., Handed Over" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="timeline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timeline</FormLabel>
                      <FormControl><Input placeholder="e.g., 18 Months" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Full Description</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-2 text-accent border-accent/20 hover:bg-accent/5"
                        onClick={handleAiEnhance}
                        disabled={isEnhancing || isUploading}
                      >
                        {isEnhancing ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        AI Enhance
                      </Button>
                    </div>
                    <FormControl><Textarea placeholder="Describe the project's features, scale, and architectural significance..." className="min-h-[120px]" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormItem>
                  <FormLabel>Project Image</FormLabel>
                  <FormControl>
                    <Input type="file" accept="image/*" className="hidden" id="project-image-upload" onChange={handleFileChange} disabled={isUploading || isEnhancing} />
                  </FormControl>
                  <label htmlFor="project-image-upload" className="cursor-pointer block">
                      {imagePreview ? (
                          <div className="relative aspect-video w-full rounded-md overflow-hidden border">
                            <Image src={imagePreview} alt="Project preview" fill className="object-cover" />
                          </div>
                      ) : (
                          <div className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-lg">
                            <Upload className="w-8 h-8 text-muted-foreground" />
                            <span className="mt-2 text-sm text-muted-foreground">Click to upload cover photo</span>
                          </div>
                      )}
                  </label>
                  <FormMessage />
                </FormItem>

                <FormField
                  control={form.control}
                  name="imageHint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image AI Keywords (optional)</FormLabel>
                      <FormControl><Input placeholder="e.g., luxury villa modern" {...field} disabled={isUploading || isEnhancing} /></FormControl>
                      <FormDescription>Help search for similar stock images if needed.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {(isUploading || isEnhancing) && (
                <div className="space-y-2">
                  <Progress value={isUploading ? uploadProgress : 100} className="w-full" />
                  <p className="text-[10px] text-center text-muted-foreground animate-pulse">
                    {isUploading ? 'Synchronizing media to cloud...' : 'Gemini AI is refining architectural copy...'}
                  </p>
                </div>
              )}

              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full h-12" disabled={isUploading || isEnhancing}>
                    {isUploading ? `Uploading... ${Math.round(uploadProgress)}%` : editingProject ? 'Save Changes' : 'Create Project'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default ProjectManagement;
