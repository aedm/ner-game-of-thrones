# NER Game of Thrones

Online fogadási játék. A szervező kiírja az eseményeket, a játékosok igen/nem
tippekkel fogadhatnak, és pontokat kapnak a helyes tippekért. A globális
ranglista valós időben frissül.

## Stack

- **Frontend**: Vite + React 18 + TypeScript
- **Backend**: Firebase (Auth + Firestore)
- **Tesztek**: Vitest + React Testing Library (unit), `@firebase/rules-unit-testing` + Firestore emulator (integráció + biztonsági szabályok)
- **CI**: GitHub Actions (minden pull requestre)

## Parancsok

| Script            | Mit csinál                                                      |
| ----------------- | --------------------------------------------------------------- |
| `npm run dev`     | Indítja a Vite dev szervert a `http://localhost:5173` címen.    |
| `npm run build`   | Típusellenőrzés + production build a `dist/` mappába.           |
| `npm run preview` | Az épített appot kiszolgálja.                                   |
| `npm run lint`    | ESLint az egész kódbázison.                                     |
| `npm run typecheck` | `tsc -b --noEmit` (minden tsconfig projektre).                |
| `npm test`        | Vitest unit/komponens tesztek.                                  |
| `npm run test:rules` | Firestore emulator + rules/integrációs tesztek.              |

## Architektúra

### Firestore séma

```
organizers/{uid}          -> szervezők jegyzéke (üres dokumentum)
users/{uid}               -> { displayName, email, photoURL, score, totalBets, createdAt }
events/{eventId}          -> { title, description, status, outcome, createdBy, ... }
events/{eventId}/bets/{uid} -> { choice: "yes"|"no", createdAt, awardedPoints }
```

### Pontozás

- A fogadás helyes, ha `bet.choice === event.outcome`. Ez esetben a játékos
  `POINTS_PER_CORRECT_BET` (jelenleg 1) pontot kap.
- A szervező az esemény lezárásakor egy batch írással állítja be az
  `outcome`-ot, frissíti minden fogadó `awardedPoints`-ját, és inkrementálja
  a győztesek `score` mezőjét.

### Biztonsági szabályok

A `firestore.rules` fájl a forrása az igazságnak:

- Bármely bejelentkezett felhasználó olvashatja az eseményeket és a
  ranglistát.
- Eseményt csak szervező hozhat létre / szerkeszthet / törölhet.
- Fogadást csak a saját uid-jével lehet leadni, nyitott eseményre, egyszer.
- A pontszámot csak szervező módosíthatja; a játékos csak a profil
  kozmetikáját írhatja át.
- Szervezőt csak a Firebase konzol / Admin SDK tud felvenni.

A szabályok minden kombinációját emulator-alapú tesztek fedik le
(`tests/rules/rules.test.ts`).

## Helyi futtatás

1. Firebase projekt létrehozása a [Firebase Console](https://console.firebase.google.com/)-on, Auth → Google provider engedélyezése.
2. `cp .env.example .env.local` és az értékek kitöltése.
3. Szervezői felvétel: a Firebase Console → Firestore → hozz létre egy
   `organizers/<uid>` dokumentumot. Az uid a saját Google-fiókod uid-je (az
   első bejelentkezés után látszik a `users/` kollekcióban).
4. Firestore rules deploy: `npx firebase deploy --only firestore:rules`.
5. `npm run dev`.

## Emulator alapú fejlesztés

```
npx firebase emulators:start --only auth,firestore
VITE_USE_EMULATOR=true npm run dev
```

## CI

A `.github/workflows/ci.yml` minden pull requesten:

- típusellenőrzést, lintet, unit teszteket, és buildet futtat a `unit` jobban;
- külön `rules` jobban elindítja a Firestore emulatort és lefuttatja a
  biztonsági szabály + integrációs teszteket.

## Tesztelési stratégia

- **Unit**: pure függvények (`scoring.ts`, mapperek), React hookok mockolt
  libekkel, React komponensek Testing Library-vel.
- **Integráció**: a `src/lib/events.ts`, `src/lib/bets.ts`, `src/lib/users.ts`,
  `src/lib/organizers.ts` szolgáltatásai valós emulator ellen futnak a
  `tests/rules/services.test.ts`-ben.
- **Biztonsági szabályok**: pozitív és negatív eseteket is lefedő tesztek a
  `tests/rules/rules.test.ts`-ben.
