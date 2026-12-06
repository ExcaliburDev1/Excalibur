# Excalibur — update

## Renamed: "Go live" → "Play with friends"
The button at the top of every game now says **Play with friends**. Starting a room is the default
(friends-only, invite by code); in the Who-can-join menu you can switch on **Go live** to also show the
room on Watch and tell your subscribers. Voice, chat, controllers and recording work the same either way.

## Clips: the "empty video" bug is fixed (for real this time)
The cause was Chrome recording **zero bytes** whenever the clip's audio track was silent (microphone
denied, or the audio was from a paused/suspended audio context). Recording now wakes the audio up and
adds a silent keep-alive so audio keeps flowing, and if audio still cannot start it records video-only —
so a clip is never empty. The webm length is written in so you can scrub it, and the Post screen opens
with the finished clip. The video editor's export was fixed the same way.

## Mobile: taps now register
Live play on phones no longer loses or delays taps — the game surface blocks the browser's scroll/zoom
gestures and sends every tap and drag straight through.

## Video editor
- Music was removed. The Look tab now has an **Original sound** volume slider.
- The joke word stickers (GG, LOL, W, L, …) are gone; stickers are emoji only now.
- Still has: join/trim/split/reorder clips, text (fonts, outline, box, shadow, animations), stickers,
  filters, brightness/contrast/colour, speed, fades, shape (landscape / vertical / square), undo/redo.

## Staff ranks (ScrollHub-style)
Accounts can be **Owner**, **Co-owner**, **Admin** or **Mod**.
- Owner: everything, including managing staff and removing accounts.
- Co-owner: everything except managing staff and removing accounts.
- Admin: give coins, run events, spectate and use the player tools, moderation.
- Mod: moderation and spectate.
Set ranks in **Admin → Staff & accounts** (owner only).

## Admin: Spy & tools (Admin+)
A new **Spy & tools** tab lists everyone online. For any player you can:
- **Watch** their screen live and **take control** to play as them — they are not told.
- Send a **notification**, screen **effects** (confetti/fireworks/hearts/snow), play **music** on their
  page (upload a file), **freeze** them, or show a **fake ban**.
- Give **free coins** to everyone online, run a random **giveaway**, start **coin rain**, or fire
  effects for everyone.
(The live view is a few frames a second — enough to see and play along. Control works while they have a
game open.)

## Admin: remove an account permanently (Owner only)
In **Staff & accounts**, "Remove an account" deletes the account, its videos and its servers for good.
This is separate from Ban (which is temporary). It cannot be undone.

## Removed from the old Excalibur
The old cosmetics locker and the admin "disguise" feature are no longer wired into the site. The code is
still present but nothing opens them.

## New environment variables
- `MAX_VIDEO_MB` / `MAX_SHORT_MB`: upload size limits (500 / 150 by default).
- Audio uploaded for the "play music on their page" tool is saved under `DATA_DIR/media` like other media.

---

# Update 2 — chests, leaderboard, invites, alt protection, feedback

## Daily chest (Rewards page)
One free chest a day. Tap it three times — each tap has a chance to bump its rarity up a tier
(common → uncommon → rare → epic → legendary → godly), and a chest can start at a higher rarity too.
The rarer it ends up, the better the loot: coins, titles and canvas colors. It is all decided on the
server, so it can't be faked, and it resets at UTC midnight.

## Titles
Won from chests. Equip one from the Rewards page (**My titles**) or your Account page, and it shows next
to your name on the leaderboard and your channel. The referral system does **not** give titles.

## Coin leaderboard (Rewards → Coin leaderboard)
Global top 100 and a Friends-only board, with your own rank called out at the bottom.

## Invite friends / referral (Rewards → Invite friends)
Everyone has a 6-letter invite code and an invite link (`/?ref=CODE`). When someone makes an account with
your code, you **both** get 1000 coins and become friends automatically. The code box is also on the sign-up
form, and a `?ref=` link fills it in by itself.

## One account per device
Each device may create one account (we use a per-device id, not your IP, so a shared school connection is
fine). If a device is already taken, sign-up shows a short "ask for another account" form — handy for shared
family computers. Requests land in **Admin → Account requests**, where staff can approve (grants that device
one more account) or deny.

## Feedback popup (+300 coins)
At a random quiet moment — never while you're in a game — players are asked what they play on, how much they
like the site, and what to improve or add. Filling it out once pays 300 coins. Answers show in
**Admin → Feedback**. It won't ask again for about a month.

## Channel pages
Removed the duplicate `@name` line under the big channel title — the username now appears once.
