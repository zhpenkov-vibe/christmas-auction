# Christmas Auction · power-up cards 🎁

A tiny phone app for the office Secret Santa. The auction itself happens in person; this app only collects the **secret power-up cards**:

1. Everyone opens one link and grabs an elf tag (01–14). **Elf 01 is the organiser**, so join first.
2. Each elf draws **Nice or Naughty** from a fixed pool of **10 Nice and 4 Naughty**, so the split always comes out exact.
3. Each elf writes one power-up card (a name plus what it does) and seals it. Nobody else sees it. The author keeps a copy on their own phone only.
4. The organiser watches who’s done, closes submissions, and presses **Print**. Cards go straight to the printer, 4 per A4 page (A6 cards with cut lines), shuffled and numbered. **The card text is never shown on screen.**
5. Cut, fold, seal each card in an envelope, write its number on the envelope, and auction them at the party.

> The full live-auction version (bidding from phones, coins, decks) is kept on the [`full-auction-idea`](../../tree/full-auction-idea) branch.

## Printing tips

- Print from a laptop. In the print dialog turn on **Background graphics** for the striped borders. Paper: A4, margins: none.
- The print preview does show the cards, small. Look away, or ask someone else to press Print.
- Numbers come from a hash of each card’s random id: they say nothing about who wrote what, and printing again gives the same numbers.

## Demo mode

Until Firebase is configured, the app runs in demo mode: data lives in your browser and syncs between tabs. Use “+ new elf tab” to play several elves at once. Add `?game=anything` for a separate game, or `?demo=1` to force demo mode later.

## Going live with Firebase (≈10 minutes, free plan)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
3. **Build → Firestore Database → Create database.** Pick a European location and start in production mode.
4. **Firestore → Rules:** replace everything with [`firestore.rules`](firestore.rules) and click **Publish**. Elves can add cards; only Elf 01 can read them.
5. **Project settings (gear) → General → Your apps → Web (`</>`).** Register an app and copy the `firebaseConfig` object.
6. Keep the values out of the repo. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, one per value:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
   The deploy workflow passes them to the build. Re-run the workflow (or push) to go live.
   For local runs, copy `.env.example` to `.env.local` (git-ignored) and fill it in.
   Note: a browser app has to ship these values to the browser, so they end up in the built JavaScript on the live site. That's expected for Firebase; the rules protect the data.
7. **Authentication → Settings → Authorized domains:** add `zhpenkov-vibe.github.io`.

## Hosting

Every push to `main` deploys to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):
**https://zhpenkov-vibe.github.io/christmas-auction/**

Rehearse with `?game=rehearsal` so the real game stays clean, or use **Admin → Reset everything** before sending the link.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/christmas-auction/
npm run build      # typecheck + production build
```

Settings (number of elves, Nice/Naughty split, text limits) live in `src/config.ts`; the rules are pure functions in `src/game.ts`.

## Trade-offs

- As organiser, Elf 01 can technically read the cards (it needs to, to print them). The app never puts them on screen.
- The shared sign-up document is writable by any signed-in elf. It’s a party game, not a bank.
