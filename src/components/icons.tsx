'use client';

import {
  DraftingCompass,
  HardHat,
  Paintbrush,
  Home,
  Building,
  Wrench,
  Shovel,
  GalleryVertical,
  FileText,
  FileCheck,
  KeyRound,
  type LucideIcon,
} from 'lucide-react';

const iconMap: { [key: string]: LucideIcon } = {
  DraftingCompass,
  HardHat,
  Paintbrush,
  Home,
  Building,
  Wrench,
  Shovel,
  GalleryVertical,
  FileText,
  FileCheck,
  KeyRound,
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
