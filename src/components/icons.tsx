'use client';

import {
  DraftingCompass,
  HardHat,
  Paintbrush,
  Home,
  Building,
  Building2,
  Wrench,
  Shovel,
  GalleryVertical,
  FileText,
  FileCheck,
  KeyRound,
  Hammer,
  Truck,
  Layers,
  Layout,
  Pencil,
  Ruler,
  type LucideIcon,
} from 'lucide-react';

/**
 * A central mapping of string names to Lucide icon components.
 * This allows Firestore data to specify icons for Services and Roadmap steps.
 */
const iconMap: { [key: string]: LucideIcon } = {
  DraftingCompass,
  HardHat,
  Paintbrush,
  Home,
  Building,
  Building2,
  Wrench,
  Shovel,
  GalleryVertical,
  FileText,
  FileCheck,
  KeyRound,
  Hammer,
  Truck,
  Layers,
  Layout,
  Pencil,
  Ruler,
};

/**
 * Returns a Lucide icon component based on a string name.
 * @param name The name of the icon (e.g., "DraftingCompass").
 * @returns The corresponding Lucide icon component or a default (Home) if not found.
 */
export const getIcon = (name: string): LucideIcon => {
  const icon = iconMap[name];
  if (process.env.NODE_ENV === 'development' && !icon) {
    console.warn(`[getIcon] Icon "${name}" not found. Falling back to default.`);
  }
  return icon || Home;
};
