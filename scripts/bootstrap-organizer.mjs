#!/usr/bin/env node
// Adds or removes a document at organizers/{uid} using Application Default
// Credentials (service account). Requires GOOGLE_APPLICATION_CREDENTIALS to
// point at a valid service account JSON.

import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID ?? "ner-dead-pool";
const uid = process.env.TARGET_UID;
const action = process.env.TARGET_ACTION ?? "add";

if (!uid) {
  console.error("Set TARGET_UID to the user uid to promote/demote.");
  process.exit(1);
}

initializeApp({ credential: applicationDefault(), projectId });
const db = getFirestore();
const ref = db.collection("organizers").doc(uid);

if (action === "remove") {
  await ref.delete();
  console.log(`Removed organizers/${uid}.`);
} else if (action === "add") {
  await ref.set({ createdAt: FieldValue.serverTimestamp() }, { merge: true });
  console.log(`Set organizers/${uid}.`);
} else {
  console.error(`Unknown TARGET_ACTION: ${action}`);
  process.exit(1);
}
