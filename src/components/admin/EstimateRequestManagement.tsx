'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirebase, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collectionGroup, query, orderBy, doc } from 'firebase/firestore';
import { ConstructionEstimateRequest } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { format } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { 
  Trash2, 
  MapPin, 
  BedDouble, 
  Maximize, 
  Clock, 
  User, 
  MoreVertical, 
  ChevronRight, 
  ClipboardCheck, 
  MessageSquareQuote,
  TrendingUp,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';

const EstimateRequestManagement = () => {
  const { firestore, user, admin, isUserLoading } = useFirebase();
  const { toast } = useToast();
  const [requestToDelete, setRequestToDelete] = useState<ConstructionEstimateRequest | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<ConstructionEstimateRequest | null>(null);

  const requestsQuery = useMemoFirebase(() => {
    if (!firestore || !admin) return null;
    return query(collectionGroup(firestore, 'estimate_requests'), orderBy('requestDate', 'desc'));
  }, [firestore, admin]);

  const { data: requests, isLoading, error } = useCollection<ConstructionEstimateRequest>(requestsQuery);

  const handleStatusUpdate = (request: ConstructionEstimateRequest, newStatus: string) => {
    if (!firestore) return;
    const requestRef = doc(firestore, `users/${request.userId}/estimate_requests`, request.id);
    updateDocumentNonBlocking(requestRef, { status: newStatus });
    toast({ 
      title: 'Workflow Updated', 
      description: `Request status transitioned to ${newStatus}.` 
    });
  };

  const handleConfirmDelete = async () => {
    if (!requestToDelete || !firestore) return;

    const { userId, id: requestId } = requestToDelete;
    const requestRef = doc(firestore, `users/${userId}/estimate_requests`, requestId);
    deleteDocumentNonBlocking(requestRef);

    toast({ title: 'Record Purged', description: `Estimate request has been removed from the registry.` });
    setRequestToDelete(null);
  };

  const stats = useMemo(() => {
    if (!requests) return { total: 0, pending: 0 };
    return {
      total: requests.length,
      pending: requests.filter(r => (r as any).status !== 'Completed' && (r as any).status !== 'Contacted').length
    };
  }, [requests]);

  if (isLoading || isUserLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
        <Card className="border-none shadow-2xl bg-white/50 backdrop-blur-sm">
          <CardContent className="p-8">
            <div className="space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-none bg-destructive/5 p-10 text-left rounded-[2rem] border border-destructive/20 shadow-2xl">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="bg-destructive/10 p-6 rounded-[2rem] h-fit">
            <AlertTriangle className="w-12 h-12 text-destructive" />
          </div>
          <div className="space-y-6 flex-1">
            <div>
              <h3 className="text-2xl font-headline font-bold text-primary tracking-tight">Access Synchronization Failed</h3>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                The security layer is preventing access to the central estimate registry. This means Firestore's <strong>isAdmin</strong> check failed for your current session.
              </p>
            </div>
            
            <div className="bg-black/5 p-6 rounded-2xl space-y-4 border border-black/5 font-body">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-destructive">
                <Fingerprint className="w-4 h-4" /> Your Current Session UID
              </div>
              <code className="block bg-white p-4 rounded-lg text-xs font-mono break-all text-primary border border-black/5 shadow-inner select-all">
                {user?.uid}
              </code>
              <p className="text-sm text-muted-foreground italic">
                Ensure there is a document in the <strong>Admins</strong> collection where the <strong>Document ID</strong> is exactly the string above.
              </p>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden group hover:scale-[1.01] transition-all">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-3 h-3 text-accent" /> Total Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold font-headline text-primary">{stats.total}</div>
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">LIFETIME REQUESTS</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden group hover:scale-[1.01] transition-all">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent flex items-center gap-2">
              <Clock className="w-3 h-3" /> Action Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold font-headline text-accent">{stats.pending}</div>
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">OPEN INQUIRIES</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
        <CardHeader className="p-10 pb-6">
          <div className="flex items-center gap-6">
            <div className="bg-accent/10 p-4 rounded-2xl">
                <ClipboardCheck className="w-8 h-8 text-accent" />
            </div>
            <div>
              <CardTitle className="font-headline text-3xl text-primary tracking-tight">Estimate Registry</CardTitle>
              <CardDescription className="text-muted-foreground text-lg mt-1 font-body">
                Incoming leads for architectural and construction projects.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-10 pt-0">
          <div className="border border-primary/5 rounded-3xl overflow-hidden shadow-2xl shadow-primary/5 bg-white">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-primary/5">
                  <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Submission Date</TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Project Details</TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Lead Status</TableHead>
                  <TableHead className="text-right font-bold text-xs uppercase tracking-[0.2em] py-6 px-8">Command</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests && requests.length > 0 ? (
                  requests.map((request) => (
                    <TableRow key={request.id} className="hover:bg-primary/[0.02] transition-colors border-primary/5 group">
                      <TableCell className="py-8 px-8">
                        <div className="flex flex-col">
                          <span className="text-primary font-bold text-sm tracking-tight">
                            {request.requestDate ? format(request.requestDate.toDate(), 'PPP') : 'Unknown'}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium uppercase mt-1">
                            {request.requestDate ? format(request.requestDate.toDate(), 'p') : ''}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-8">
                        <div className="flex items-center gap-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                               <MapPin className="w-3 h-3 text-accent" />
                               <span className="text-sm font-bold text-primary">{request.location}</span>
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                               <span className="flex items-center gap-1"><Maximize className="w-2.5 h-2.5" /> {request.plotSize}</span>
                               <span className="flex items-center gap-1"><BedDouble className="w-2.5 h-2.5" /> {request.numberOfBedrooms} BR</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-8">
                        <Badge variant="outline" className={`rounded-full px-4 py-1 text-[9px] font-bold uppercase tracking-widest border-none ${
                          (request as any).status === 'Completed' ? 'bg-green-500/10 text-green-600' :
                          (request as any).status === 'Contacted' ? 'bg-blue-500/10 text-blue-600' :
                          (request as any).status === 'Reviewing' ? 'bg-accent/10 text-accent' :
                          'bg-primary/5 text-primary'
                        }`}>
                          {(request as any).status || 'Pending Review'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right py-8 px-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-primary/5">
                              <MoreVertical className="h-5 w-5 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-2 bg-white border-primary/10 shadow-3xl rounded-2xl">
                            <DropdownMenuLabel className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Lead Operations</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-primary/5" />
                            <DropdownMenuItem onClick={() => setSelectedRequest(request)} className="py-3 px-4 rounded-xl cursor-pointer hover:bg-primary/5 group">
                              <MessageSquareQuote className="mr-3 h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                              <span className="text-sm font-medium">Inspect Details</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-primary/5" />
                            <DropdownMenuLabel className="px-4 py-3 text-[9px] font-black uppercase tracking-widest text-accent opacity-60">Status Transition</DropdownMenuLabel>
                            {['Reviewing', 'Contacted', 'Completed'].map((status) => (
                              <DropdownMenuItem 
                                key={status}
                                onClick={() => handleStatusUpdate(request, status)} 
                                className="py-3 px-4 rounded-xl cursor-pointer hover:bg-accent/5 group"
                              >
                                <ChevronRight className="mr-3 h-3 w-3 text-accent transition-transform group-hover:translate-x-1" />
                                <span className="text-sm font-medium">Mark as {status}</span>
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator className="bg-primary/5" />
                            <DropdownMenuItem 
                              onClick={() => setRequestToDelete(request)}
                              className="py-3 px-4 rounded-xl text-destructive focus:text-destructive focus:bg-destructive/5 cursor-pointer font-bold group"
                            >
                              <Trash2 className="mr-3 h-4 w-4 transition-transform group-hover:scale-110" />
                              <span className="text-sm">Delete Record</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic font-body text-base">
                      The pipeline is currently clear.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Inspect Details Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-3xl p-10 bg-white max-w-xl">
          <DialogHeader>
            <div className="bg-accent/10 p-5 rounded-2xl w-fit mb-6">
               <TrendingUp className="w-8 h-8 text-accent" />
            </div>
            <DialogTitle className="font-headline text-3xl text-primary tracking-tight">Request Specification</DialogTitle>
            <DialogDescription className="text-lg text-muted-foreground mt-2 font-body">
              Client interest logged on {selectedRequest?.requestDate ? format(selectedRequest.requestDate.toDate(), 'PPP p') : ''}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-8 space-y-8">
            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-1.5 p-6 bg-primary/[0.02] rounded-2xl border border-primary/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Location Scope</span>
                  <div className="flex items-center gap-2 text-primary font-bold">
                     <MapPin className="w-4 h-4 text-accent" />
                     {selectedRequest?.location}
                  </div>
               </div>
               <div className="space-y-1.5 p-6 bg-primary/[0.02] rounded-2xl border border-primary/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Plot Magnitude</span>
                  <div className="flex items-center gap-2 text-primary font-bold">
                     <Maximize className="w-4 h-4 text-accent" />
                     {selectedRequest?.plotSize}
                  </div>
               </div>
            </div>

            <div className="space-y-1.5 p-6 bg-primary/[0.02] rounded-2xl border border-primary/5">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Architectural Requirement</span>
               <div className="flex items-center gap-2 text-primary font-bold text-lg">
                  <BedDouble className="w-5 h-5 text-accent" />
                  {selectedRequest?.numberOfBedrooms} Bedroom Residence
               </div>
            </div>

            <div className="space-y-1.5 p-6 bg-muted/20 rounded-2xl border border-dashed">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Client Association</span>
               <div className="flex items-center gap-3 text-muted-foreground font-mono text-xs mt-2 truncate">
                  <User className="w-4 h-4 flex-shrink-0" />
                  {selectedRequest?.userId}
               </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button className="rounded-2xl h-14 px-8 font-headline text-base bg-primary hover:bg-primary/90 shadow-xl" onClick={() => setSelectedRequest(null)}>
              Dismiss Inspection
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!requestToDelete} onOpenChange={(open) => !open && setRequestToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] border-none shadow-3xl p-12 bg-white max-w-xl">
          <AlertDialogHeader>
            <div className="bg-destructive/10 p-6 rounded-[2rem] w-fit mb-8">
              <Trash2 className="w-10 h-10 text-destructive" />
            </div>
            <AlertDialogTitle className="font-headline text-4xl text-primary leading-tight tracking-tight">Purge Record?</AlertDialogTitle>
            <AlertDialogDescription className="text-lg text-muted-foreground mt-4 leading-relaxed font-body">
              This will permanently delete the estimate request for <strong className="text-primary font-bold">{requestToDelete?.location}</strong>. This action is terminal and cannot be reversed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-12 gap-4">
            <AlertDialogCancel className="rounded-2xl h-14 px-10 text-base font-headline border-primary/10 hover:bg-primary/5 transition-all">Abort</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive hover:bg-destructive/90 rounded-2xl h-14 px-10 text-base font-headline font-bold shadow-xl shadow-destructive/20 transition-all">
              Execute Purge
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EstimateRequestManagement;