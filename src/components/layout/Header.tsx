"use client";

import Link from 'next/link';
import { Building2, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

const Header = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <header className="bg-primary text-primary-foreground shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-accent" />
            <span className="font-headline text-xl md:text-2xl font-bold tracking-tight">
              Soleman Construction
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="#services" className="font-medium hover:text-accent transition-colors">Services</Link>
            <Link href="#projects" className="font-medium hover:text-accent transition-colors">Projects</Link>
            <Link href="#process" className="font-medium hover:text-accent transition-colors">Our Process</Link>
            <Link href="#reviews" className="font-medium hover:text-accent transition-colors">Reviews</Link>
            <Link href="#contact" className="font-medium hover:text-accent transition-colors">Contact</Link>
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            {isMounted && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-primary text-primary-foreground border-l-primary-foreground/20 w-[250px] sm:w-[300px]">
                  <nav className="flex flex-col space-y-8 pt-20 text-lg">
                    <SheetClose asChild>
                      <Link href="#services" className="font-medium hover:text-accent transition-colors text-center">Services</Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="#projects" className="font-medium hover:text-accent transition-colors text-center">Projects</Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="#process" className="font-medium hover:text-accent transition-colors text-center">Our Process</Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="#reviews" className="font-medium hover:text-accent transition-colors text-center">Reviews</Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="#contact" className="font-medium hover:text-accent transition-colors text-center">Contact</Link>
                    </SheetClose>
                  </nav>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
