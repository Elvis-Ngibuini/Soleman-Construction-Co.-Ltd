"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { DraftingCompass, Ruler, HardHat, Hammer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const servicesData = {
  architecture: {
    title: 'Architecture & Design',
    Icon: DraftingCompass,
    items: ['Conceptual Design', '3D Visualization', 'Structural Engineering', 'Permit Acquisition'],
    bgColor: 'bg-primary',
    textColor: 'text-primary-foreground',
  },
  construction: {
    title: 'Construction & Execution',
    Icon: Hammer,
    items: ['Project Management', 'Quality Craftsmanship', 'Site Supervision', 'Turnkey Handover'],
    bgColor: 'bg-card',
    textColor: 'text-card-foreground',
  },
};

type ServicePanelProps = {
    side: 'architecture' | 'construction';
    service: {
        title: string;
        Icon: LucideIcon;
        items: string[];
        bgColor: string;
        textColor: string;
    };
    hover: string | null;
    setHover: (side: string | null) => void;
}

const ServicePanel = ({ side, service, hover, setHover }: ServicePanelProps) => {
  const isHovered = hover === side;
  const otherSideHovered = hover !== null && hover !== side;

  return (
    <motion.div
      className={`relative p-8 md:p-12 flex flex-col justify-center items-start overflow-hidden ${service.bgColor} ${service.textColor}`}
      onHoverStart={() => setHover(side)}
      onHoverEnd={() => setHover(null)}
      animate={{ width: isHovered ? '70%' : otherSideHovered ? '30%' : '50%' }}
      transition={{ type: 'spring', stiffness: 200, damping: 30 }}
    >
      <div className="relative z-10 w-full">
        <service.Icon className="h-12 w-12 text-accent mb-4" />
        <h3 className="font-headline text-2xl md:text-3xl font-bold">{service.title}</h3>
        <motion.ul 
            className="mt-6 space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered || hover === null ? 1 : 0 }}
            transition={{ duration: 0.3, delay: isHovered ? 0.2 : 0 }}
        >
          {service.items.map((item: string) => (
            <li key={item} className="flex items-center gap-3">
              {side === 'architecture' ? <Ruler className="w-5 h-5 text-accent" /> : <HardHat className="w-5 h-5 text-accent" />}
              <span className="text-base">{item}</span>
            </li>
          ))}
        </motion.ul>
      </div>
       <motion.div 
        className={`absolute inset-0 ${service.bgColor}`} 
        initial={{opacity: 0}} 
        animate={{opacity: otherSideHovered ? 0.7 : 0}}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
};

const ServicesSplit = () => {
  const [hoveredPanel, setHoveredPanel] = useState<string | null>(null);

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[60vh] rounded-lg shadow-2xl overflow-hidden">
      <ServicePanel side="architecture" service={servicesData.architecture} hover={hoveredPanel} setHover={setHoveredPanel} />
      <ServicePanel side="construction" service={servicesData.construction} hover={hoveredPanel} setHover={setHoveredPanel} />
    </div>
  );
};

export default ServicesSplit;
