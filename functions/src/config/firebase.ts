import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

export const db = admin.firestore();
export const PROJECTS_COLLECTION = "projects";


export const DB_COLLECTIONS = {
  HISTORY: "history",
  CHANNELS: "channels",
  CRON_JOBS: "cron_jobs",
  FEED: "feed",
} as const;

export type DBCollections = typeof DB_COLLECTIONS[keyof typeof DB_COLLECTIONS];