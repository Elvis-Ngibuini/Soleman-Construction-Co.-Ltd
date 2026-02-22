"use client";

import { useState } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { useToast } from '@/hooks/use-toast';
import { FileText } from 'lucide-react';
import { useFirebase, useUser, addDocumentNonBlocking, initiateAnonymousSignIn } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  plotSize: z.string().min(3, { message: 'Plot size is required.' }),
  location: z.string().min(3, { message: 'Location is required.' }),
  numberOfBedrooms: z.coerce.number().min(1, { message: 'At least 1 bedroom is required.' }),
});

const QuickQuote = () => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { firestore, auth } = useFirebase();
  const { user } = useUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      plotSize: '',
      location: '',
      numberOfBedrooms: 1,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firebase is not properly configured.' });
      return;
    }

    if (!user) {
      initiateAnonymousSignIn(auth);
      toast({ title: 'Please Sign In', description: 'To save your estimate request, we need to sign you in. Please submit your request again in a moment.' });
      return;
    }
    
    const requestsCollection = collection(firestore, 'users', user.uid, 'estimate_requests');
    addDocumentNonBlocking(requestsCollection, {
      ...values,
      userId: user.uid,
      requestDate: serverTimestamp(),
    });

    toast({
      title: 'Estimate Request Sent!',
      description: "We've received your details and will get back to you shortly.",
    });
    setOpen(false);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          variant="default"
          className="fixed bottom-6 right-6 h-16 w-16 bg-accent hover:bg-accent/90 rounded-full shadow-2xl md:w-auto md:h-12 md:rounded-lg animate-pulse z-40"
        >
          <FileText className="h-6 w-6 md:mr-2" />
          <span className="hidden md:inline font-headline">Get an Estimate</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Get a Quick Estimate</DialogTitle>
          <DialogDescription>
            Provide some basic details and our team will prepare a preliminary estimate for you.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="plotSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Plot Size (e.g., 50x100 ft)</FormLabel>
                  <FormControl>
                    <Input placeholder="50x100 ft" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location (e.g., Karen, Nairobi)</FormLabel>
                  <FormControl>
                    <Input placeholder="Karen, Nairobi" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="numberOfBedrooms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Bedrooms</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="submit" className="w-full">Request Estimate</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default QuickQuote;
