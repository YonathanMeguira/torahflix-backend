export interface UserHistory {
  videoId: string;
  userId: string;
  start: number;
  end: number;
  // in case of multiple watching, is incremented by 1 for each watching
  timesSeen: number;
}
