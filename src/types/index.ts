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
}

export interface ConstructionEstimateRequest {
  id: string;
  plotSize: string;
  location: string;
  numberOfBedrooms: number;
  requestDate: Timestamp;
  userId: string;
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
}
