import ProjectGallery from './ProjectGallery';

const ProjectsSection = () => {
  return (
    <section id="projects" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">
            Our Featured Projects
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            A glimpse into the quality and craftsmanship we bring to every build.
          </p>
        </div>
        <ProjectGallery />
      </div>
    </section>
  );
};

export default ProjectsSection;
