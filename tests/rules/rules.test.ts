import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  it,
} from "vitest";
import {
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  closeEnv,
  getEnv,
  resetData,
  seedBet,
  seedEvent,
  seedOrganizer,
  seedUser,
} from "./testEnv";

const ORGANIZER_UID = "org1";
const PLAYER_UID = "player1";
const OTHER_UID = "player2";

function openEventData(createdBy = ORGANIZER_UID) {
  return {
    title: "Nyitott esemény",
    description: "",
    createdAt: 0,
    createdBy,
    status: "open",
    outcome: null,
    resolvedAt: null,
    resolvedBy: null,
  };
}

function resolvedEventData() {
  return {
    ...openEventData(),
    status: "resolved",
    outcome: "yes",
    resolvedAt: 0,
    resolvedBy: ORGANIZER_UID,
  };
}

beforeAll(async () => {
  await getEnv();
});
afterAll(async () => {
  await closeEnv();
});
beforeEach(async () => {
  await resetData();
  await seedOrganizer(ORGANIZER_UID);
});

async function playerDb() {
  const env = await getEnv();
  return env.authenticatedContext(PLAYER_UID, { email: "p@e.com" }).firestore();
}

async function organizerDb() {
  const env = await getEnv();
  return env
    .authenticatedContext(ORGANIZER_UID, { email: "o@e.com" })
    .firestore();
}

async function anonymousDb() {
  const env = await getEnv();
  return env.unauthenticatedContext().firestore();
}

describe("firestore rules — organizers collection", () => {
  it("lets signed-in users read organizers to render admin UI", async () => {
    const db = await playerDb();
    await assertSucceeds(getDoc(doc(db, "organizers", ORGANIZER_UID)));
  });

  it("blocks anonymous reads", async () => {
    const db = await anonymousDb();
    await assertFails(getDoc(doc(db, "organizers", ORGANIZER_UID)));
  });

  it("never lets a client write organizers", async () => {
    const db = await organizerDb();
    await assertFails(
      setDoc(doc(db, "organizers", "someone"), { createdAt: 0 })
    );
  });
});

describe("firestore rules — users collection", () => {
  it("lets a user create their own profile with zero score", async () => {
    const db = await playerDb();
    await assertSucceeds(
      setDoc(doc(db, "users", PLAYER_UID), {
        displayName: "P",
        email: "p@e.com",
        photoURL: null,
        score: 0,
        totalBets: 0,
        createdAt: serverTimestamp(),
      })
    );
  });

  it("prevents a user from creating a profile with non-zero score", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "users", PLAYER_UID), {
        displayName: "P",
        email: "p@e.com",
        photoURL: null,
        score: 50,
        totalBets: 0,
        createdAt: serverTimestamp(),
      })
    );
  });

  it("prevents a user from creating another user's profile", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "users", OTHER_UID), {
        displayName: "O",
        email: "o@e.com",
        photoURL: null,
        score: 0,
        totalBets: 0,
        createdAt: serverTimestamp(),
      })
    );
  });

  it("blocks a user from raising their own score", async () => {
    await seedUser(PLAYER_UID, {
      displayName: "P",
      email: "p@e.com",
      photoURL: null,
      score: 1,
      totalBets: 0,
      createdAt: 0,
    });
    const db = await playerDb();
    await assertFails(
      updateDoc(doc(db, "users", PLAYER_UID), { score: 999 })
    );
  });

  it("lets a user update cosmetic fields on their own profile", async () => {
    await seedUser(PLAYER_UID, {
      displayName: "P",
      email: "p@e.com",
      photoURL: null,
      score: 3,
      totalBets: 1,
      createdAt: 0,
    });
    const db = await playerDb();
    await assertSucceeds(
      updateDoc(doc(db, "users", PLAYER_UID), { displayName: "Pete" })
    );
  });

  it("lets an organizer update any user's score", async () => {
    await seedUser(PLAYER_UID, {
      displayName: "P",
      email: "p@e.com",
      photoURL: null,
      score: 0,
      totalBets: 0,
      createdAt: 0,
    });
    const db = await organizerDb();
    await assertSucceeds(
      updateDoc(doc(db, "users", PLAYER_UID), { score: 10 })
    );
  });

  it("never lets a user delete a profile", async () => {
    await seedUser(PLAYER_UID, {
      displayName: "P",
      email: "p@e.com",
      photoURL: null,
      score: 0,
      totalBets: 0,
      createdAt: 0,
    });
    const db = await playerDb();
    const { deleteDoc } = await import("firebase/firestore");
    await assertFails(deleteDoc(doc(db, "users", PLAYER_UID)));
  });
});

describe("firestore rules — events collection", () => {
  it("blocks anonymous users from reading events", async () => {
    await seedEvent("e1", openEventData());
    const db = await anonymousDb();
    await assertFails(getDoc(doc(db, "events", "e1")));
  });

  it("allows signed-in players to read events", async () => {
    await seedEvent("e1", openEventData());
    const db = await playerDb();
    await assertSucceeds(getDoc(doc(db, "events", "e1")));
  });

  it("prevents non-organizers from creating events", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "events", "new"), openEventData(PLAYER_UID))
    );
  });

  it("allows organizers to create a well-formed event", async () => {
    const db = await organizerDb();
    await assertSucceeds(
      setDoc(doc(db, "events", "new"), openEventData())
    );
  });

  it("rejects event creation with empty title", async () => {
    const db = await organizerDb();
    await assertFails(
      setDoc(doc(db, "events", "new"), {
        ...openEventData(),
        title: "",
      })
    );
  });

  it("rejects event creation with status != open", async () => {
    const db = await organizerDb();
    await assertFails(
      setDoc(doc(db, "events", "new"), {
        ...openEventData(),
        status: "resolved",
      })
    );
  });

  it("rejects event creation with createdBy mismatch", async () => {
    const db = await organizerDb();
    await assertFails(
      setDoc(doc(db, "events", "new"), openEventData(PLAYER_UID))
    );
  });

  it("lets organizers resolve an event", async () => {
    await seedEvent("e1", openEventData());
    const db = await organizerDb();
    await assertSucceeds(
      updateDoc(doc(db, "events", "e1"), {
        status: "resolved",
        outcome: "yes",
        resolvedAt: serverTimestamp(),
        resolvedBy: ORGANIZER_UID,
      })
    );
  });

  it("blocks players from editing events", async () => {
    await seedEvent("e1", openEventData());
    const db = await playerDb();
    await assertFails(
      updateDoc(doc(db, "events", "e1"), { title: "hack" })
    );
  });
});

describe("firestore rules — bets subcollection", () => {
  beforeEach(async () => {
    await seedEvent("e1", openEventData());
    await seedEvent("e2", resolvedEventData());
  });

  it("lets a player place their own bet on an open event", async () => {
    const db = await playerDb();
    await assertSucceeds(
      setDoc(doc(db, "events", "e1", "bets", PLAYER_UID), {
        choice: "yes",
        createdAt: serverTimestamp(),
        awardedPoints: null,
      })
    );
  });

  it("prevents placing a bet under a different uid", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "events", "e1", "bets", OTHER_UID), {
        choice: "yes",
        createdAt: serverTimestamp(),
        awardedPoints: null,
      })
    );
  });

  it("prevents betting on resolved events", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "events", "e2", "bets", PLAYER_UID), {
        choice: "yes",
        createdAt: serverTimestamp(),
        awardedPoints: null,
      })
    );
  });

  it("rejects bets with awardedPoints set at creation", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "events", "e1", "bets", PLAYER_UID), {
        choice: "yes",
        createdAt: serverTimestamp(),
        awardedPoints: 99,
      })
    );
  });

  it("rejects bets with an invalid choice value", async () => {
    const db = await playerDb();
    await assertFails(
      setDoc(doc(db, "events", "e1", "bets", PLAYER_UID), {
        choice: "maybe",
        createdAt: serverTimestamp(),
        awardedPoints: null,
      })
    );
  });

  it("prevents a player from modifying their own bet", async () => {
    await seedBet("e1", PLAYER_UID, {
      choice: "yes",
      createdAt: 0,
      awardedPoints: null,
    });
    const db = await playerDb();
    await assertFails(
      updateDoc(doc(db, "events", "e1", "bets", PLAYER_UID), {
        choice: "no",
      })
    );
  });

  it("lets the organizer update awardedPoints on a bet", async () => {
    await seedBet("e1", PLAYER_UID, {
      choice: "yes",
      createdAt: 0,
      awardedPoints: null,
    });
    const db = await organizerDb();
    await assertSucceeds(
      updateDoc(doc(db, "events", "e1", "bets", PLAYER_UID), {
        awardedPoints: 1,
      })
    );
  });
});
