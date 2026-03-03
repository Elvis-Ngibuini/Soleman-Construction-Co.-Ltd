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
import { MessageSquarePlus, Sparkles } from 'lucide-react';
import StarRating from '../ui/star-rating';
import { useFirebase, useUser, addDocumentNonBlocking, initiateAnonymousSignIn } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).max(49, { message: 'Name is too long.' }),
  reviewText: z.string().min(10, { message: 'Review must be at least 10 characters.' }).max(499, { message: 'Review is too long.' }),
  rating: z.number().min(1, { message: 'Please provide a rating.' }).max(5),
});

/**
 * Public component to add a client review.
 * Uses non-blocking Firebase mutations and handles anonymous sign-in for security.
 */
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
        toast({ variant: 'destructive', title: 'Connection Error', description: 'Firebase is not properly configured.' });
        return;
    }

    if (!user) {
        initiateAnonymousSignIn(auth);
        toast({ 
          title: 'Authorization Required', 
          description: 'To maintain project integrity, we are signing you in. Please submit again in a moment.' 
        });
        return;
    }

    const reviewsCollection = collection(firestore, 'reviews');
    addDocumentNonBlocking(reviewsCollection, {
      ...values,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });

    toast({
      title: 'Testimonial Logged',
      description: 'Thank you for sharing your experience with Soleman Construction.',
    });
    setOpen(false);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-white font-headline h-14 px-8 rounded-none shadow-xl transition-all hover:scale-105">
          <MessageSquarePlus className="mr-2 h-5 w-5" />
          Share Your Experience
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-none border-none shadow-3xl">
        <DialogHeader className="space-y-4">
          <div className="bg-accent/10 p-4 rounded-full w-fit">
             <Sparkles className="w-6 h-6 text-accent" />
          </div>
          <DialogTitle className="font-headline text-3xl font-bold text-primary tracking-tighter">Project Feedback</DialogTitle>
          <DialogDescription className="text-lg font-body leading-relaxed">
            Your narrative helps future clients appreciate the precision of our architectural process.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Your Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. John Doe" className="h-12 rounded-none border-primary/10 focus:ring-accent" {...field} />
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
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Experience Narrative</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the architectural journey..." 
                      className="min-h-[140px] rounded-none border-primary/10 focus:ring-accent"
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
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-primary/60">Quality Rating</FormLabel>
                  <FormControl>
                    <div className="bg-primary/5 p-6 flex justify-center border border-primary/5">
                      <StarRating rating={field.value} onRatingChange={field.onChange} size={32} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-6">
              <Button type="submit" className="w-full h-16 text-xl font-headline bg-primary hover:bg-primary/90 shadow-2xl">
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