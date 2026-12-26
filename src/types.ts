import type { Category } from './data';

export interface Campus {
  id: string;
  name: string;
  city: string;
  blurb: string;
  status?: string;
}

export interface College {
  id: string;
  campusId: string;
  name: string;
  kind: string;
  nearbyNote: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export interface Post {
  comments: Comment[];
  id: string;
  title: string;
  category: Category;
  campusId: string;
  zone: string;
  price: string;
  mediaType: 'Image' | 'Video';
  mediaUrl?: string;
  mediaCaption: string;
  author: string;
  verifiedAuthor: boolean;
  peerVerified: boolean;
  pending: boolean;
  upvotes: number;
  helpful: number;
  outdated: number;
  featured?: boolean;
  notes: string;
  pros: string[];
  cons: string[];
  tags: string[];
  createdAt: number;
}

export interface Listing {
  id: string;
  name: string;
  campusId: string;
  zone: string;
  occupancy: 'Single' | 'Double' | 'Triple';
  rent: number;
  deposit: number;
  gender: string;
  wifiMbps: number;
  wifiUptime: string;
  ventilation: number;
  daylight: number;
  quiet: number;
  safety: number;
  curfew: string;
  food: string;
  noiseNote: string;
  featured?: boolean;
  imageUrl?: string;
  gradient: string;
  status: 'pending' | 'approved';
  tags: string[];
  createdAt: number;
}

export type VendorPlan = 'featured_pg' | 'student_deal' | 'spotlight';

export interface VendorService {
  id: string;
  businessName: string;
  businessType: string;
  campusId: string;
  zone: string;
  offerTitle: string;
  offerDetail: string;
  contact: string;
  plan: VendorPlan;
  status: 'pending' | 'approved';
  createdAt: number;
}

export interface NewListingInput {
  name: string;
  campusId: string;
  zone: string;
  occupancy: 'Single' | 'Double' | 'Triple';
  rent: number;
  deposit: number;
  gender: string;
  wifiMbps: number;
  wifiUptime: string;
  ventilation: number;
  daylight: number;
  quiet: number;
  safety: number;
  curfew: string;
  food: string;
  noiseNote: string;
  imageUrl?: string;
  tags: string[];
}
