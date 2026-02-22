'use client';

import { Building2, Phone, Mail, MapPin, Facebook, Twitter, Linkedin } from "lucide-react";
import Link from 'next/link';
import { useState, useEffect } from 'react';

const Footer = () => {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer id="footer-contact" className="bg-primary text-primary-foreground">
      <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-sm">
          {/* Company Info */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-10 w-10 text-accent" />
              <span className="font-headline text-3xl font-bold tracking-tighter">Soleman Construction</span>
            </div>
            <p className="text-primary-foreground/70 max-w-xs text-base leading-relaxed font-body">
              Specializing in high-end residential and commercial architecture. We deliver excellence from blueprint to keys with unwavering precision.
            </p>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <h4 className="font-headline text-lg font-bold tracking-[0.2em] uppercase text-accent">Contact Details</h4>
            <ul className="space-y-4 text-base font-body">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 text-accent flex-shrink-0" />
                <span className="text-primary-foreground/80">123 Riverside Drive, Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-accent flex-shrink-0" />
                <a href="mailto:contact@soleman.co.ke" className="hover:text-accent transition-colors text-primary-foreground/80">
                  contact@soleman.co.ke
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-accent flex-shrink-0" />
                <a href="tel:+254700123456" className="hover:text-accent transition-colors text-primary-foreground/80">
                  +254 700 123 456
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="space-y-6">
             <h4 className="font-headline text-lg font-bold tracking-[0.2em] uppercase text-accent">Follow Our Journey</h4>
             <div className="flex space-x-6">
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-all duration-300 hover:scale-110" aria-label="Facebook">
                    <Facebook className="h-6 w-6" />
                </Link>
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-all duration-300 hover:scale-110" aria-label="Twitter">
                    <Twitter className="h-6 w-6" />
                </Link>
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-all duration-300 hover:scale-110" aria-label="LinkedIn">
                    <Linkedin className="h-6 w-6" />
                </Link>
             </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-white/10 text-center">
          <p className="text-sm text-primary-foreground/40 font-body">
            &copy; {year || '...'} Soleman Construction Co. Ltd. All rights reserved. | <Link href="/admin" className="hover:text-accent transition-colors">Staff Login</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
