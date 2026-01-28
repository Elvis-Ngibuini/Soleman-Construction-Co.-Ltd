import Link from 'next/link';
import { Building2 } from 'lucide-react';

const Header = () => {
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
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="#services" className="font-medium hover:text-accent transition-colors">Services</Link>
            <Link href="#process" className="font-medium hover:text-accent transition-colors">Our Process</Link>
            <Link href="#contact" className="font-medium hover:text-accent transition-colors">Contact</Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
