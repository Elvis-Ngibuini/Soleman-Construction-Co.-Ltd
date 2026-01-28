import Roadmap from './Roadmap';

const RoadmapSection = () => {
  return (
    <section id="process" className="py-20 md:py-32 bg-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">
            Our Plot-to-Keys Roadmap
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            A transparent and structured process that guides you from initial idea to final handover.
          </p>
        </div>
        <Roadmap />
      </div>
    </section>
  );
};

export default RoadmapSection;
