import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";

const RULES_PATH = resolve(__dirname, "../../firestore.rules");

let env: RulesTestEnvironment | null = null;

export async function getEnv(): Promise<RulesTestEnvironment> {
  if (env) return env;
  env = await initializeTestEnvironment({
    projectId: "demo-nergot",
    firestore: {
      rules: readFileSync(RULES_PATH, "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
  return env;
}

export async function closeEnv(): Promise<void> {
  if (!env) return;
  await env.cleanup();
  env = null;
}

export async function resetData(): Promise<void> {
  const e = await getEnv();
  await e.clearFirestore();
}

export async function seedOrganizer(uid: string): Promise<void> {
  const e = await getEnv();
  await e.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "organizers", uid), { createdAt: 0 });
  });
}

export async function seedEvent(
  eventId: string,
  data: Record<string, unknown>
): Promise<void> {
  const e = await getEnv();
  await e.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "events", eventId), data);
  });
}

export async function seedBet(
  eventId: string,
  uid: string,
  data: Record<string, unknown>
): Promise<void> {
  const e = await getEnv();
  await e.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "events", eventId, "bets", uid), data);
  });
}

export async function seedUser(
  uid: string,
  data: Record<string, unknown>
): Promise<void> {
  const e = await getEnv();
  await e.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "users", uid), data);
  });
}
