
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Lock, Mail, AlertCircle, Loader2, HelpCircle, Clipboard } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await signIn(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      let message = "An unexpected error occurred.";
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        message = "Invalid email or password.";
      } else if (err.message) {
        message = err.message;
      }
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyUidToClipboard = (uid: string) => {
    navigator.clipboard.writeText(uid);
    toast({
      title: "UID Copied",
      description: "You can now paste this into the Firestore Document ID field.",
    });
  };

  // Extract UID from error message if present for debugging
  const extractedUid = error?.match(/\(([^)]+)\)/)?.[1];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0c10] p-4 font-body">
      <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/bg/1920/1080')] bg-cover bg-center opacity-10 pointer-events-none" />
      
      <Card className="w-full max-w-md border-white/5 bg-[#161b22] shadow-2xl relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
        
        <CardHeader className="space-y-2 text-center pt-10">
          <div className="mx-auto bg-accent p-3 rounded-xl w-fit mb-4">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="font-headline text-3xl font-bold text-white tracking-tight">Admin Portal</CardTitle>
          <CardDescription className="text-gray-400">
            Secure access for Soleman Construction staff only.
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-6 pt-6 px-8">
            {error && (
              <div className="space-y-4">
                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Access Denied</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
                
                {extractedUid && (
                  <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-lg space-y-3">
                    <div className="flex gap-3 text-sm text-blue-200">
                      <HelpCircle className="h-5 w-5 shrink-0 text-blue-400" />
                      <p>
                        <strong>Bootstrap Required:</strong> This account exists but is not an admin. Copy the UID below and create a document with this ID in the <code className="text-blue-300">admins</code> Firestore collection.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 bg-black/40 p-2 rounded border border-white/5">
                      <code className="text-[10px] text-blue-300 flex-1 truncate">{extractedUid}</code>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 hover:bg-blue-500/20"
                        onClick={() => copyUidToClipboard(extractedUid)}
                      >
                        <Clipboard className="h-3 w-3 text-blue-400" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-bold text-gray-300 uppercase tracking-widest">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@soleman.co.ke" 
                    className="pl-10 h-12 bg-black/20 border-white/10 text-white focus:ring-accent focus:border-accent"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-bold text-gray-300 uppercase tracking-widest">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-10 h-12 bg-black/20 border-white/10 text-white focus:ring-accent focus:border-accent"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>
          </CardContent>
          
          <CardFooter className="flex flex-col gap-4 pb-10 px-8">
            <Button 
              type="submit" 
              className="w-full h-14 bg-accent hover:bg-accent/90 text-white font-headline text-lg rounded-lg transition-all shadow-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Verifying Identity...
                </>
              ) : "Enter Dashboard"}
            </Button>
            
            <Link href="/" className="text-sm text-gray-500 hover:text-accent transition-colors text-center w-full">
              Back to main site
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
