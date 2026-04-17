import type { ReactNode } from "react";
import type { FirebaseBundle } from "./lib/firebase";
import { FirebaseProvider } from "./lib/context";

// eslint-disable-next-line react-refresh/only-export-components
export function makeFakeBundle(): FirebaseBundle {
  return {
    app: {} as FirebaseBundle["app"],
    auth: {} as FirebaseBundle["auth"],
    db: {} as FirebaseBundle["db"],
    googleProvider: {} as FirebaseBundle["googleProvider"],
  };
}

export function TestProvider({ children }: { children: ReactNode }) {
  return (
    <FirebaseProvider value={makeFakeBundle()}>{children}</FirebaseProvider>
  );
}
