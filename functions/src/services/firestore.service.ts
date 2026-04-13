import { Service } from "typedi";
import { db, DBCollections } from "../config/firebase";

type FirestoreGetRequest = {
  collection: DBCollections;
  id: string;
};

type FirestoreUpsertRequest<T> = {
  collection: DBCollections;
  id: string;
  data: Partial<T>;
};

@Service()
export class FirestoreService {
  async get<T>({ collection, id }: FirestoreGetRequest): Promise<T> {
    const ref = await db.collection(collection).doc(id).get();
    return ref.data() as T;
  }

  async getMany<T>({
    collection,
    ids,
  }: {
    collection: DBCollections;
    ids: string[];
  }): Promise<T[]> {
    const refs = ids.map((id) => db.collection(collection).doc(id));
    const snapshots = await db.getAll(...refs);

    return snapshots.map((snap) => snap.data() as T);
  }

  async upsert<T>({
    collection,
    id,
    data,
  }: FirestoreUpsertRequest<T>): Promise<void> {
    await db.collection(collection).doc(id).set(data, { merge: true });
  }

  async upsertMany<T>({
    collection,
    data,
  }: {
    collection: DBCollections;
    data: { id: string; data: Partial<T> }[];
  }): Promise<void> {
    const batch = db.batch();
    data.forEach(({ id, data }) => {
      const ref = db.collection(collection).doc(id);
      batch.set(ref, data, { merge: true });
    });
    await batch.commit();
  }
}
