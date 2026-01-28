import type { Timestamp } from 'firebase/firestore';

export interface Review {
  id: string;
  name: string;
  reviewText: string;
  rating: number;
  createdAt: Timestamp;
  userId: string;
}
