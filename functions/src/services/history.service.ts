import { Service } from "typedi";
import { DB_COLLECTIONS } from "../config/firebase";
import { FirestoreService } from "./firestore.service";
import { UserHistory } from "../models/UserHistory";

@Service()
export class HistoryService {
  constructor(private readonly firestoreService: FirestoreService) {}

  async get(id: string): Promise<UserHistory> {
    return this.firestoreService.get<UserHistory>({
      collection: DB_COLLECTIONS.HISTORY,
      id,
    });
  }

  async upsert(id: string, data: Partial<UserHistory>): Promise<void> {
    return this.firestoreService.upsert<UserHistory>({
      collection: DB_COLLECTIONS.HISTORY,
      id,
      data,
    });
  }
}
