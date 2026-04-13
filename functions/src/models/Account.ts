import { User } from './User';

export type AgeGroup = '5-7' | '8-10' | '10-12' | '10-15' | 'adultes';

export const AGE_GROUPS: AgeGroup[] = ['5-7', '8-10', '10-12', '10-15', 'adultes'];

export function ageToGroup(age: number): AgeGroup {
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 12) return '10-12';
  if (age <= 15) return '10-15';
  return 'adultes';
}

export function getAgeGroup(dateOfBirth: number): AgeGroup {
  const age = new Date().getFullYear() - dateOfBirth;
  return ageToGroup(age);
}

export type TorahCategory = 'Parasha' | 'Halacha' | 'Moussar' | 'Talmud' | 'Films IA';

export const CATEGORIES: TorahCategory[] = ['Parasha', 'Halacha', 'Moussar', 'Talmud', 'Films IA'];

export interface CatalogItem {
  type: 'channel' | 'video';
  url: string;
  category?: TorahCategory;
}

export interface Account {
  id: string;
  userIds: string[];
  language?: 'en' | 'fr' | 'he';
  email?: string;
  adminId: string;
  users?: User[];
}

export interface Thumbnail {
  title: string;
  image: string;
  language?: string;
  numOfVideos?: number;
}

export interface Video extends Thumbnail {
  id: string;
  picture: string;
  publishedAt: string;
  viewCount?: number;
  title: string;
  views?: number;
  url?: string;
}

export interface Category {
  title: string;
  numOfVideos?: number;
}

export function calculateViewPerDay(totalViews: number, publishedAt: string): number {
  const publishedDate = new Date(publishedAt);
  const now = new Date();
  const daysSincePublished = (now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60);
  if (daysSincePublished === 0) return totalViews;
  return totalViews / daysSincePublished;
}
