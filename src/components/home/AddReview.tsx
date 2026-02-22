'use client';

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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { MessageSquarePlus } from 'lucide-react';
import StarRating from '../ui/star-rating';
import { useFirebase, useUser, addDocumentNonBlocking, initiateAnonymousSignIn } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).max(49, { message: 'Name is too long.' }),
  reviewText: z.string().min(10, { message: 'Review must be at least 10 characters.' }).max(499, { message: 'Review is too long.' }),
  rating: z.number().min(1, { message: 'Please provide a rating.' }).max(5),
});

const AddReview = () => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { firestore, auth } = useFirebase();
  const { user } = useUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      reviewText: '',
      rating: 0,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !firestore) {
        toast({ variant: 'destructive', title: 'Error', description: 'Firebase is not properly configured.' });
        return;
    }

    if (!user) {
        initiateAnonymousSignIn(auth);
        toast({ title: 'Please Sign In', description: 'To leave a review, we need to sign you in. Please submit your review again in a moment.' });
        return;
    }

    const reviewsCollection = collection(firestore, 'reviews');
    addDocumentNonBlocking(reviewsCollection, {
      ...values,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });

    toast({
      title: 'Review Submitted!',
      description: 'Thank you for your feedback.',
    });
    setOpen(false);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-white font-headline shadow-lg transition-all hover:scale-105">
          <MessageSquarePlus className="mr-2 h-5 w-5" />
          Share Your Experience
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl font-bold text-primary">Add a Testimonial</DialogTitle>
          <DialogDescription className="text-lg">
            Your feedback is invaluable to us and helps future clients understand the Soleman standard.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary font-bold">Your Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. John Doe" className="border-primary/10 focus:border-accent" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reviewText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary font-bold">Your Experience</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Tell us about the project we completed for you..." 
                      className="min-h-[120px] border-primary/10 focus:border-accent"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary font-bold">Overall Rating</FormLabel>
                  <FormControl>
                    <div className="bg-primary/5 p-4 rounded-lg flex justify-center">
                      <StarRating rating={field.value} onRatingChange={field.onChange} size={32} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="submit" className="w-full h-12 text-lg font-headline bg-primary hover:bg-primary/90">
                Submit Testimonial
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddReview;
