# Christmas Auction 🎁

A live, phone-first Secret Santa auction for the office party. Everyone opens one link, grabs an elf tag, writes a secret power-up card, and then bids on gifts and power-ups with 30 coins each. 1 coin = €1 for charity.

## How the game works

1. **Sign-up.** Open the link, pick a free elf tag (01–14) and type your name. Elf 01 is the admin, so the organiser joins first.
2. **Nice or Naughty.** Each elf draws from a pool of 10 Nice and 4 Naughty slots, then writes one power-up card. Cards are anonymous.
3. **Auction.** The admin opens the auction and starts each lot. Lots alternate: gift, power-up, gift, power-up…
   - Everyone bids live from their phone with +1 / +3 / +5.
   - Every bid tops the clock back up to 10 seconds. When it hits zero, the highest bidder wins and pays.
   - Once you win a gift you can’t bid on gifts anymore (power-ups stay open).
   - A gift nobody bids on goes to the back of the line. If only one elf has no gift left (or nobody without a gift has coins), they get it for free.
   - A power-up nobody bids on gets one more chance at the end, then it stays sealed.
   - Power-up cards are revealed only to the person who wins them.
4. **Power-up round.** Everyone opens their gift. The admin calls elves in order. On your turn you can use cards from **My deck**, which removes them and posts to the live feed. The action itself happens in the room.
5. **Coins by hand.** For cards like “lose 10 coins”, tap your coins at the top to add or remove some. Everyone sees the change in the feed.
6. **Done.** The admin finishes the game and everyone sees the results and the charity total.

The admin tab (Elf 01 only) has: open auction, start lot, +10 s, close now, undo last result, next elf, finish, and a reset for rehearsals. **Keep the admin phone on the Admin or Auction screen during the auction**: it is the referee that closes a lot when the clock runs out.

## Demo mode

Until Firebase is configured, the app runs in demo mode: data lives in your browser and syncs between tabs. Use the “+ new player tab” link to play several elves at once. Add `?game=anything` to start a separate game, or `?demo=1` to force demo mode later.

## Going live with Firebase (≈10 minutes, free plan)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
3. **Build → Firestore Database → Create database.** Pick a European location (e.g. `eur3` or `europe-west3`) and start in production mode.
4. **Firestore → Rules:** replace everything with the contents of [`firestore.rules`](firestore.rules) and click **Publish**.
5. **Project settings (gear) → General → Your apps → Web (`</>`).** Register an app (no hosting needed) and copy the `firebaseConfig` object.
6. Paste it into [`src/config.ts`](src/config.ts) in place of `null`, then commit and push. The web config is not a secret; the rules above protect the data.
7. **Authentication → Settings → Authorized domains:** add `zhpenkov-vibe.github.io`.

## Hosting on GitHub Pages

Every push to `main` builds and deploys through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The app is then at **https://zhpenkov-vibe.github.io/christmas-auction/**

## Rehearse before the party

Play a full round with a couple of colleagues using `?game=rehearsal`, so the real game (`main`) stays clean. Or use **Admin → Reset the game** before everyone joins.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/christmas-auction/
npm run build      # typecheck + production build
```

Rules (players, Nice/Naughty split, coins, timers) live in `src/config.ts`. All game rules are pure functions in `src/game.ts`.

## Known trade-offs

- It’s a party game, not a bank: the shared game document is writable by every signed-in player, so someone with dev tools could cheat. Power-up card contents are protected by the rules.
- As admin, Elf 01 can technically read all cards (needed to deal the lots). The app never shows them.
- Timers use each phone’s clock; a second of drift between phones doesn’t matter in practice.
