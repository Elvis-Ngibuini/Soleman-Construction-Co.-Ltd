
import type { Timestamp } from 'firebase/firestore';

export interface Review {
  id: string;
  name: string;
  reviewText: string;
  rating: number;
  createdAt: Timestamp;
  userId: string;
}

export interface Service {
  id:string;
  name: string;
  description: string;
  icon: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  location?: string;
  status?: string;
  timeline?: string;
}

export interface ConstructionEstimateRequest {
  id: string;
  plotSize: string;
  location: string;
  numberOfBedrooms: number;
  requestDate: Timestamp;
  userId: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: Timestamp;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
}

export interface HomePageContent {
  heroHeadline: string;
  heroSubheadline: string;
  heroBlueprintImageUrl: string;
  heroRealImageUrl: string;
  // Section text
  servicesHeadline?: string;
  servicesSubheadline?: string;
  projectsHeadline?: string;
  projectsSubheadline?: string;
  roadmapHeadline?: string;
  roadmapSubheadline?: string;
  reviewsHeadline?: string;
  reviewsSubheadline?: string;
  contactHeadline?: string;
  contactSubheadline?: string;
}
