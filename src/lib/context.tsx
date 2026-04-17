import { createContext, useContext, type ReactNode } from "react";
import type { FirebaseBundle } from "./firebase";

const FirebaseContext = createContext<FirebaseBundle | null>(null);

export function FirebaseProvider({
  value,
  children,
}: {
  value: FirebaseBundle;
  children: ReactNode;
}) {
  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFirebase(): FirebaseBundle {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error("useFirebase must be used within FirebaseProvider");
  }
  return ctx;
}
