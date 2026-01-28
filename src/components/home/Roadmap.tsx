import { FileText, DraftingCompass, Stamp, Shovel, KeyRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type RoadmapStep = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const roadmapSteps: RoadmapStep[] = [
  {
    title: 'Consultation',
    description: 'We start by understanding your vision, requirements, and budget.',
    icon: FileText,
  },
  {
    title: '3D Modeling & Design',
    description: 'Our architects create detailed 3D models and blueprints for your approval.',
    icon: DraftingCompass,
  },
  {
    title: 'Approvals & Permits',
    description: 'We handle all necessary paperwork and acquire permits from local authorities.',
    icon: Stamp,
  },
  {
    title: 'Groundbreaking',
    description: 'With everything in place, our construction team begins work on-site.',
    icon: Shovel,
  },
  {
    title: 'Handover',
    description: 'We conduct a final walkthrough and hand over the keys to your new property.',
    icon: KeyRound,
  },
];

const Roadmap = () => {
  return (
    <div className="relative max-w-2xl mx-auto">
      <div className="absolute left-6 top-0 h-full w-0.5 bg-border -translate-x-1/2" aria-hidden="true"></div>
      
      <div className="space-y-12">
        {roadmapSteps.map((step, index) => (
          <div key={step.title} className="relative flex items-start gap-6 group">
            <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-card border-2 border-primary shadow-md transition-all duration-300 group-hover:scale-110 group-hover:border-accent">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors duration-300 group-hover:bg-accent">
                <step.icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
              </div>
            </div>
            <div className="pt-2">
              <h3 className="font-headline text-xl font-bold text-primary">{`Step ${index + 1}: ${step.title}`}</h3>
              <p className="mt-1 text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Roadmap;
