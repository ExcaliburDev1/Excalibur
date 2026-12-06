# Excalibur — update

## Renamed: "Go live" → "Play with friends"
The button at the top of every game now says **Play with friends**. Starting a room is the default
(friends-only, invite by code); in the Who-can-join menu you can switch on **Go live** to also show the
room on Watch and tell your subscribers. Voice, chat, controllers and recording work the same either way.

## Clips: the "empty video" bug is fixed
Recording now captures the real game/stream directly instead of a re-drawn canvas, so clips come out
valid every time. The webm length is written in so you can scrub them. Press **Record** while playing
with friends or watching, stop, and the Post screen opens with your clip.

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
