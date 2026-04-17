import { doc, getDoc, onSnapshot, type Firestore } from "firebase/firestore";

export async function isOrganizer(
  db: Firestore,
  uid: string
): Promise<boolean> {
  const snap = await getDoc(doc(db, "organizers", uid));
  return snap.exists();
}

export function subscribeIsOrganizer(
  db: Firestore,
  uid: string,
  onChange: (isOrganizer: boolean) => void
): () => void {
  return onSnapshot(doc(db, "organizers", uid), (snap) => {
    onChange(snap.exists());
  });
}
