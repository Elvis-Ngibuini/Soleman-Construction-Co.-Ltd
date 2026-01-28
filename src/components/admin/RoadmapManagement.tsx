'use client';

import { useState } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCollection,
  useFirebase,
  useMemoFirebase,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
  initiateAnonymousSignIn,
} from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { RoadmapStep } from '@/types';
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
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

const formSchema = z.object({
  order: z.coerce.number().min(0, { message: 'Order must be a positive number.' }),
  title: z.string().min(3, { message: 'Title must be at least 3 characters.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  icon: z.string().min(2, { message: 'Icon name is required.' }),
});

const RoadmapManagement = () => {
  const { firestore, auth, user } = useFirebase();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<RoadmapStep | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { order: 0, title: '', description: '', icon: '' },
  });

  const roadmapQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'roadmap_steps'), orderBy('order'));
  }, [firestore]);

  const { data: steps, isLoading, error } = useCollection<RoadmapStep>(roadmapQuery);

  const handleAddNew = () => {
    setEditingStep(null);
    form.reset({ order: (steps?.length || 0) + 1, title: '', description: '', icon: '' });
    setDialogOpen(true);
  };

  const handleEdit = (step: RoadmapStep) => {
    setEditingStep(step);
    form.reset(step);
    setDialogOpen(true);
  };

  const handleDelete = (stepId: string) => {
    if (!firestore || !auth || !user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage the roadmap.' });
        if(auth) initiateAnonymousSignIn(auth);
        return;
    }
    deleteDocumentNonBlocking(doc(firestore, 'roadmap_steps', stepId));
    toast({ title: 'Roadmap Step Deleted', description: 'The step has been successfully removed.' });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !auth || !user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please sign in to manage the roadmap.' });
        if(auth) initiateAnonymousSignIn(auth);
        return;
    }

    if (editingStep) {
      const stepRef = doc(firestore, 'roadmap_steps', editingStep.id);
      setDocumentNonBlocking(stepRef, values, { merge: true });
      toast({ title: 'Roadmap Step Updated', description: 'The step has been successfully updated.' });
    } else {
      const stepsCollection = collection(firestore, 'roadmap_steps');
      addDocumentNonBlocking(stepsCollection, values);
      toast({ title: 'Roadmap Step Added', description: 'The new step has been created.' });
    }

    setDialogOpen(false);
    setEditingStep(null);
    form.reset();
  }

  if (error) {
    return <p className="text-destructive">Error loading roadmap steps: {error.message}</p>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Manage Roadmap</CardTitle>
          <CardDescription>
            Add, edit, or delete the steps in your "Plot-to-Keys" roadmap.
          </CardDescription>
        </div>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2" />
          Add Step
        </Button>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Order</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[150px]">Icon</TableHead>
                <TableHead className="text-right w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : steps && steps.length > 0 ? (
                steps.map((step) => (
                  <TableRow key={step.id}>
                    <TableCell className="font-medium text-center">{step.order}</TableCell>
                    <TableCell className="font-medium">{step.title}</TableCell>
                    <TableCell className="text-muted-foreground">{step.description}</TableCell>
                    <TableCell><code>{step.icon}</code></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(step)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(step.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No roadmap steps found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableCaption>A list of your roadmap steps.</TableCaption>
          </Table>
        </div>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">
              {editingStep ? 'Edit Step' : 'Add New Step'}
            </DialogTitle>
            <DialogDescription>
                {editingStep ? 'Update the details for this roadmap step.' : 'Enter the details for the new roadmap step.'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order</FormLabel>
                    <FormControl><Input type="number" placeholder="1" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Step Title</FormLabel>
                    <FormControl><Input placeholder="e.g., Consultation" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Textarea placeholder="Describe the step..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lucide Icon Name</FormLabel>
                    <FormControl><Input placeholder="e.g., FileText" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full">
                    {editingStep ? 'Save Changes' : 'Create Step'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default RoadmapManagement;
