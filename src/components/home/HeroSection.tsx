import { PlaceHolderImages } from '@/lib/placeholder-images';
import BlueprintReveal from './BlueprintReveal';

const HeroSection = () => {
  const blueprintImg = PlaceHolderImages.find(img => img.id === 'blueprint');
  const realEstateImg = PlaceHolderImages.find(img => img.id === 'real_estate');

  if (!blueprintImg || !realEstateImg) {
    return null; // Or some fallback UI
  }

  return (
    <section className="relative w-full h-[60vh] md:h-[80vh] bg-primary text-primary-foreground overflow-hidden">
       <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-4 bg-black/40">
        <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter">
          From Blueprint to Reality
        </h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-primary-foreground/80">
          Precision in design, excellence in execution. We bring your vision to life.
        </p>
      </div>
      <BlueprintReveal
        blueprintImg={blueprintImg.imageUrl}
        realImg={realEstateImg.imageUrl}
      />
    </section>
  );
};

export default HeroSection;
