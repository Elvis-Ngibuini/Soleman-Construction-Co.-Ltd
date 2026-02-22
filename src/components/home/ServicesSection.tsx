import ServicesSplit from './ServicesSplit';

const ServicesSection = () => {
  return (
    <section id="services" className="py-24 md:py-32 bg-background overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
            Craftsmanship & Excellence
          </span>
          <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
            Our Premium Services
          </h2>
          <div className="w-24 h-1 bg-accent mx-auto mb-8" />
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
            From visionary architecture to meticulous execution, we provide comprehensive solutions 
            tailored to the most discerning tastes.
          </p>
        </div>
        <ServicesSplit />
      </div>
    </section>
  );
};

export default ServicesSection;