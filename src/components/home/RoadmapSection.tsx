import Roadmap from './Roadmap';

const RoadmapSection = () => {
  return (
    <section id="process" className="py-24 md:py-32 bg-primary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
            A Transparent Journey
          </span>
          <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
            Our Plot-to-Keys Roadmap
          </h2>
          <div className="w-24 h-1 bg-accent mx-auto mb-8" />
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
            A meticulous and structured process that ensures every detail of your vision 
            is captured and executed to perfection.
          </p>
        </div>
        <Roadmap />
      </div>
    </section>
  );
};

export default RoadmapSection;