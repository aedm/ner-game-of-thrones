import { useEffect, useState } from "react";
import { useFirebase } from "../lib/context";
import { subscribeIsOrganizer } from "../lib/organizers";

export function useIsOrganizer(uid: string | null): boolean {
  const { db } = useFirebase();
  const [value, setValue] = useState(false);

  useEffect(() => {
    if (!uid) {
      setValue(false);
      return;
    }
    return subscribeIsOrganizer(db, uid, setValue);
  }, [db, uid]);

  return value;
}
