export interface User {
  id: string;
  name: string;
  birthYear: number;
  channelIds?: string[];
  isAdmin?: boolean;
  playlistsIds?: string[];
  email?: string;
  photoURL?: string;
  language?: 'en' | 'fr' | 'he';
  lastSeen?: number;
  createdAt: number;
}
