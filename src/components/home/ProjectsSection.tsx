import ProjectGallery from './ProjectGallery';

const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block">
            Portfolio of Distinction
          </span>
          <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
            Featured Projects
          </h2>
          <div className="w-24 h-1 bg-accent mx-auto mb-8" />
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
            A showcase of our most prestigious architectural achievements and construction 
            masterpieces across Nairobi and beyond.
          </p>
        </div>
        <ProjectGallery />
      </div>
    </section>
  );
};

export default ProjectsSection;
