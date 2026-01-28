import { Building2 } from "lucide-react";

const Footer = () => {
  return (
    <footer id="contact" className="bg-primary text-primary-foreground">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex justify-center items-center gap-2 mb-4">
            <Building2 className="h-6 w-6 text-accent" />
            <span className="font-headline text-xl font-bold">Soleman Construction Co. Ltd</span>
        </div>
        <p className="text-sm text-primary-foreground/70">
          Building Dreams, Creating Futures.
        </p>
        <p className="mt-4 text-xs text-primary-foreground/50">
          &copy; {new Date().getFullYear()} Soleman Construction Co. Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
