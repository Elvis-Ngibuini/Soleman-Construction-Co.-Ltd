import ServicesSplit from './ServicesSplit';

const ServicesSection = () => {
  return (
    <section id="services" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">Our Services</h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Comprehensive solutions to bring your architectural visions to life, from design to completion.
          </p>
        </div>
        <ServicesSplit />
      </div>
    </section>
  );
};

export default ServicesSection;
