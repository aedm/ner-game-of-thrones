import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  type Firestore,
} from "firebase/firestore";
import { createEvent, deleteOpenEvent, resolveEvent } from "../../src/lib/events";
import { placeBet } from "../../src/lib/bets";
import { ensureUserProfile } from "../../src/lib/users";
import { isOrganizer } from "../../src/lib/organizers";
import {
  closeEnv,
  getEnv,
  resetData,
  seedEvent,
  seedOrganizer,
  seedUser,
} from "./testEnv";

const ORG = "org1";
const P1 = "player1";
const P2 = "player2";

beforeAll(async () => {
  await getEnv();
});
afterAll(async () => {
  await closeEnv();
});
beforeEach(async () => {
  await resetData();
  await seedOrganizer(ORG);
});

async function dbAs(uid: string | null): Promise<Firestore> {
  const env = await getEnv();
  const ctx =
    uid === null
      ? env.unauthenticatedContext()
      : env.authenticatedContext(uid, { email: `${uid}@e.com` });
  return ctx.firestore() as unknown as Firestore;
}

async function seedPlayer(uid: string): Promise<void> {
  await seedUser(uid, {
    displayName: uid,
    email: `${uid}@e.com`,
    photoURL: null,
    score: 0,
    totalBets: 0,
    createdAt: 0,
  });
}

describe("isOrganizer()", () => {
  it("returns true for a seeded organizer", async () => {
    const db = await dbAs(ORG);
    expect(await isOrganizer(db, ORG)).toBe(true);
  });

  it("returns false for a non-organizer", async () => {
    const db = await dbAs(P1);
    expect(await isOrganizer(db, P1)).toBe(false);
  });
});

describe("ensureUserProfile()", () => {
  it("creates a new profile with a zero score", async () => {
    const db = await dbAs(P1);
    await ensureUserProfile(db, {
      uid: P1,
      displayName: "Pete",
      email: "pete@e.com",
      photoURL: null,
    });
    const snap = await getDoc(doc(db, "users", P1));
    expect(snap.exists()).toBe(true);
    expect(snap.data()).toMatchObject({
      displayName: "Pete",
      email: "pete@e.com",
      score: 0,
      totalBets: 0,
    });
  });

  it("refreshes profile fields without touching score", async () => {
    await seedUser(P1, {
      displayName: "Pete",
      email: "pete@e.com",
      photoURL: null,
      score: 7,
      totalBets: 2,
      createdAt: 0,
    });
    const db = await dbAs(P1);
    await ensureUserProfile(db, {
      uid: P1,
      displayName: "Pete Updated",
      email: "pete@e.com",
      photoURL: "https://x/p.png",
    });
    const snap = await getDoc(doc(db, "users", P1));
    expect(snap.data()).toMatchObject({
      displayName: "Pete Updated",
      photoURL: "https://x/p.png",
      score: 7,
      totalBets: 2,
    });
  });
});

describe("createEvent()", () => {
  it("allows an organizer to create a valid event", async () => {
    const db = await dbAs(ORG);
    const id = await createEvent(db, ORG, {
      title: "Lesz hó?",
      description: "Hamarosan tél jön.",
    });
    const snap = await getDoc(doc(db, "events", id));
    expect(snap.data()).toMatchObject({
      title: "Lesz hó?",
      description: "Hamarosan tél jön.",
      status: "open",
      outcome: null,
      createdBy: ORG,
    });
  });

  it("rejects an empty title via validation", async () => {
    const db = await dbAs(ORG);
    await expect(
      createEvent(db, ORG, { title: "   ", description: "" })
    ).rejects.toThrow(/cím/);
  });

  it("prevents a non-organizer from creating events", async () => {
    const db = await dbAs(P1);
    await expect(
      createEvent(db, P1, { title: "Hack", description: "" })
    ).rejects.toThrow();
  });
});

describe("placeBet()", () => {
  beforeEach(async () => {
    await seedPlayer(P1);
    await seedPlayer(P2);
    await seedEvent("open1", {
      title: "E",
      description: "",
      createdAt: 0,
      createdBy: ORG,
      status: "open",
      outcome: null,
      resolvedAt: null,
      resolvedBy: null,
    });
    await seedEvent("closed1", {
      title: "E",
      description: "",
      createdAt: 0,
      createdBy: ORG,
      status: "resolved",
      outcome: "yes",
      resolvedAt: 0,
      resolvedBy: ORG,
    });
  });

  it("places a bet on an open event and increments totalBets", async () => {
    const db = await dbAs(P1);
    await placeBet(db, P1, "open1", "yes");
    const bet = await getDoc(doc(db, "events", "open1", "bets", P1));
    expect(bet.data()?.choice).toBe("yes");
    const user = await getDoc(doc(db, "users", P1));
    expect(user.data()?.totalBets).toBe(1);
  });

  it("refuses to bet twice on the same event", async () => {
    const db = await dbAs(P1);
    await placeBet(db, P1, "open1", "yes");
    await expect(placeBet(db, P1, "open1", "no")).rejects.toThrow(/Már/);
  });

  it("refuses to bet on a resolved event", async () => {
    const db = await dbAs(P1);
    await expect(placeBet(db, P1, "closed1", "yes")).rejects.toThrow(
      /lezárult/
    );
  });

  it("refuses to bet on a missing event", async () => {
    const db = await dbAs(P1);
    await expect(placeBet(db, P1, "nonexistent", "yes")).rejects.toThrow(
      /nem létezik/
    );
  });
});

describe("resolveEvent()", () => {
  beforeEach(async () => {
    await seedPlayer(P1);
    await seedPlayer(P2);
    await seedEvent("e1", {
      title: "E",
      description: "",
      createdAt: 0,
      createdBy: ORG,
      status: "open",
      outcome: null,
      resolvedAt: null,
      resolvedBy: null,
    });
  });

  it("awards points to correct bettors and marks the event resolved", async () => {
    const p1Db = await dbAs(P1);
    const p2Db = await dbAs(P2);
    await placeBet(p1Db, P1, "e1", "yes");
    await placeBet(p2Db, P2, "e1", "no");

    const orgDb = await dbAs(ORG);
    const result = await resolveEvent(orgDb, ORG, "e1", "yes");
    expect(result.awardedUsers).toBe(1);

    const event = await getDoc(doc(orgDb, "events", "e1"));
    expect(event.data()).toMatchObject({
      status: "resolved",
      outcome: "yes",
      resolvedBy: ORG,
    });

    const winner = await getDoc(doc(orgDb, "users", P1));
    const loser = await getDoc(doc(orgDb, "users", P2));
    expect(winner.data()?.score).toBe(1);
    expect(loser.data()?.score).toBe(0);

    const winnerBet = await getDoc(doc(orgDb, "events", "e1", "bets", P1));
    const loserBet = await getDoc(doc(orgDb, "events", "e1", "bets", P2));
    expect(winnerBet.data()?.awardedPoints).toBe(1);
    expect(loserBet.data()?.awardedPoints).toBe(0);
  });

  it("does not award points when resolving an event with no bets", async () => {
    const orgDb = await dbAs(ORG);
    const result = await resolveEvent(orgDb, ORG, "e1", "no");
    expect(result.awardedUsers).toBe(0);
    const event = await getDoc(doc(orgDb, "events", "e1"));
    expect(event.data()?.status).toBe("resolved");
  });

  it("fails when the caller is not an organizer", async () => {
    const playerDb = await dbAs(P1);
    await expect(
      resolveEvent(playerDb, P1, "e1", "yes")
    ).rejects.toThrow();
  });
});

describe("deleteOpenEvent()", () => {
  it("deletes the event along with all of its bets", async () => {
    await seedPlayer(P1);
    await seedEvent("e1", {
      title: "E",
      description: "",
      createdAt: 0,
      createdBy: ORG,
      status: "open",
      outcome: null,
      resolvedAt: null,
      resolvedBy: null,
    });
    const pDb = await dbAs(P1);
    await placeBet(pDb, P1, "e1", "yes");

    const orgDb = await dbAs(ORG);
    await deleteOpenEvent(orgDb, "e1");

    const eventSnap = await getDoc(doc(orgDb, "events", "e1"));
    expect(eventSnap.exists()).toBe(false);
    const betsSnap = await getDocs(collection(orgDb, "events", "e1", "bets"));
    expect(betsSnap.empty).toBe(true);
  });
});
