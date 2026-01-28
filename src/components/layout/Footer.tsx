import { Building2, Phone, Mail, MapPin, Facebook, Twitter, Linkedin } from "lucide-react";
import Link from 'next/link';

const Footer = () => {
  return (
    <footer id="footer-contact" className="bg-primary text-primary-foreground">
      <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-accent" />
              <span className="font-headline text-2xl font-bold">Soleman Construction</span>
            </div>
            <p className="text-primary-foreground/70 max-w-xs">
              Building high-end residential and commercial properties with a focus on quality, precision, and client satisfaction.
            </p>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="font-headline text-lg font-semibold tracking-wider uppercase text-accent">Contact Info</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 text-accent flex-shrink-0" />
                <span>123 Riverside Drive, Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-accent flex-shrink-0" />
                <a href="mailto:contact@soleman.co.ke" className="hover:text-accent transition-colors">
                  contact@soleman.co.ke
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-accent flex-shrink-0" />
                <a href="tel:+254700123456" className="hover:text-accent transition-colors">
                  +254 700 123 456
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
             <h4 className="font-headline text-lg font-semibold tracking-wider uppercase text-accent">Follow Us</h4>
             <div className="flex space-x-4">
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors" aria-label="Facebook">
                    <Facebook className="h-6 w-6" />
                    <span className="sr-only">Facebook</span>
                </Link>
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors" aria-label="Twitter">
                    <Twitter className="h-6 w-6" />
                    <span className="sr-only">Twitter</span>
                </Link>
                <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors" aria-label="LinkedIn">
                    <Linkedin className="h-6 w-6" />
                    <span className="sr-only">LinkedIn</span>
                </Link>
             </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-primary-foreground/10 text-center">
          <p className="text-sm text-primary-foreground/50">
            &copy; {new Date().getFullYear()} Soleman Construction. All rights reserved. | <Link href="/admin" className="hover:text-accent transition-colors">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
