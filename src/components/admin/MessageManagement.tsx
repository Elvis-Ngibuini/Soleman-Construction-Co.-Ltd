
'use client';

import { useCollection, useFirebase, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { ContactMessage } from '@/types';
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
import { Trash2, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { format } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useState } from 'react';

const MessageManagement = () => {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'contact_messages'), orderBy('submittedAt', 'desc'));
  }, [firestore]);

  const { data: messages, isLoading, error } = useCollection<ContactMessage>(messagesQuery);

  const handleDelete = (id: string) => {
    if (!firestore) return;
    deleteDocumentNonBlocking(doc(firestore, 'contact_messages', id));
    toast({ title: 'Message Deleted', description: 'Inquiry removed successfully.' });
  };

  if (isLoading) {
    return (
        <Card>
            <CardHeader><CardTitle>Contact Inquiries</CardTitle></CardHeader>
            <CardContent>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
  }

  if (error) return <p className="text-destructive">Error: {error.message}</p>;

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Contact Inquiries</CardTitle>
        <CardDescription>View and manage general messages from site visitors.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {messages && messages.length > 0 ? (
                messages.map((msg) => (
                    <TableRow key={msg.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedMessage(msg)}>
                    <TableCell className="text-xs">
                        {msg.submittedAt ? format(msg.submittedAt.toDate(), 'PPp') : ''}
                    </TableCell>
                    <TableCell className="font-medium">{msg.name}</TableCell>
                    <TableCell className="max-w-[300px] truncate">{msg.subject}</TableCell>
                    <TableCell className="text-right">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                        >
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">No messages found.</TableCell>
                </TableRow>
                )}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>

    <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
        <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
                <DialogTitle className="font-headline text-2xl">{selectedMessage?.subject}</DialogTitle>
                <DialogDescription>
                    From: {selectedMessage?.name} ({selectedMessage?.email})
                </DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-4">
                <div className="bg-muted/30 p-4 rounded-lg text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedMessage?.message}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    Submitted on {selectedMessage?.submittedAt && format(selectedMessage.submittedAt.toDate(), 'PPPP p')}
                </div>
            </div>
            <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setSelectedMessage(null)}>Close</Button>
                <Button asChild>
                    <a href={`mailto:${selectedMessage?.email}?subject=Re: ${selectedMessage?.subject}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        Reply via Email
                    </a>
                </Button>
            </div>
        </DialogContent>
    </Dialog>
    </>
  );
};

export default MessageManagement;
