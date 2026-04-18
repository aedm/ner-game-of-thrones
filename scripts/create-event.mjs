#!/usr/bin/env node
// Creates a Firestore event via the admin SDK. Optionally promotes the sole
// registered user to organizer — useful for the very first run when no one
// is an organizer yet.
//
// Environment:
//   FIREBASE_PROJECT_ID    (default: ner-dead-pool)
//   EVENT_TITLE            (required)
//   EVENT_DESCRIPTION      (optional)
//   PROMOTE_SOLE_USER      "true" to promote the only user in users/
//   GOOGLE_APPLICATION_CREDENTIALS must point to a service account json.

import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID ?? "ner-dead-pool";
const title = process.env.EVENT_TITLE;
const description = process.env.EVENT_DESCRIPTION ?? "";
const promoteSoleUser = process.env.PROMOTE_SOLE_USER === "true";

if (!title) {
  console.error("EVENT_TITLE is required.");
  process.exit(1);
}

initializeApp({ credential: applicationDefault(), projectId });
const db = getFirestore();

let organizerUid = "__bootstrap__";

if (promoteSoleUser) {
  const users = await db.collection("users").get();
  if (users.size === 1) {
    const uid = users.docs[0].id;
    await db
      .collection("organizers")
      .doc(uid)
      .set({ createdAt: FieldValue.serverTimestamp() }, { merge: true });
    console.log(`Promoted sole user ${uid} to organizer.`);
    organizerUid = uid;
  } else {
    console.warn(
      `Skipping promote: found ${users.size} users (need exactly 1).`
    );
  }
} else {
  const organizers = await db.collection("organizers").limit(1).get();
  if (!organizers.empty) {
    organizerUid = organizers.docs[0].id;
  }
}

const ref = await db.collection("events").add({
  title: title.trim(),
  description: description.trim(),
  createdAt: FieldValue.serverTimestamp(),
  createdBy: organizerUid,
  status: "open",
  outcome: null,
  resolvedAt: null,
  resolvedBy: null,
});
console.log(`Created event ${ref.id}: "${title.trim()}"`);
