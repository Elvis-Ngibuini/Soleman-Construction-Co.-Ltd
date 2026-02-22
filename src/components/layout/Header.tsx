"use client";

import Link from 'next/link';
import { Building2, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

/**
 * The primary navigation header for the application.
 * Features a responsive design with a desktop navbar and a mobile side-sheet menu.
 */
const Header = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const navLinks = [
    { href: "#services", label: "Services" },
    { href: "#projects", label: "Projects" },
    { href: "#process", label: "Our Process" },
    { href: "#reviews", label: "Reviews" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <header className="bg-primary/95 backdrop-blur-md text-primary-foreground shadow-xl sticky top-0 z-50 border-b border-white/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 md:h-24">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-accent p-2 rounded-sm transition-transform duration-500 group-hover:rotate-[360deg]">
              <Building2 className="h-6 w-6 text-accent-foreground" />
            </div>
            <span className="font-headline text-xl md:text-2xl font-bold tracking-tighter leading-none transition-colors duration-300 group-hover:text-accent">
              Soleman Construction
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary-foreground/80 hover:text-accent transition-all duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            {isMounted && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="hover:bg-accent/10">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-primary text-primary-foreground border-l-white/10 w-[300px]">
                  <div className="flex flex-col h-full py-12">
                    <div className="flex items-center gap-3 mb-12 px-4">
                      <Building2 className="h-8 w-8 text-accent" />
                      <span className="font-headline text-2xl font-bold">Soleman</span>
                    </div>
                    <nav className="flex flex-col space-y-6">
                      {navLinks.map((link) => (
                        <SheetClose asChild key={link.href}>
                          <Link 
                            href={link.href} 
                            className="text-lg font-headline font-bold hover:text-accent transition-colors px-4 py-2 rounded-md hover:bg-white/5"
                          >
                            {link.label}
                          </Link>
                        </SheetClose>
                      ))}
                    </nav>
                    <div className="mt-auto px-4">
                      <Button className="w-full bg-accent hover:bg-accent/90 text-white font-headline" asChild>
                         <Link href="#contact">Get a Consultation</Link>
                      </Button>
                    </div>
                  </div>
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
