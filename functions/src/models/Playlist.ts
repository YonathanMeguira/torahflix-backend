import { Video } from './Account';

function generateCustomCode(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export class Playlist {
  id: string;
  videoIds: string[];
  title: string;
  illustation?: string;
  link: string;
  videos?: Video[];

  constructor(videoIds: string[], title: string) {
    const code = generateCustomCode(8);
    this.id = code;
    this.videoIds = videoIds;
    this.title = title;
    this.link = `/playlists/${code}`;
  }

  serialize() {
    return JSON.parse(JSON.stringify(this));
  }
}
