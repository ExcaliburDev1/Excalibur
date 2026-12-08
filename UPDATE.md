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

---

# Update 3 — ScrollHub-style admin + anti-alt names + responsive top bar

## Live player count (CCU)
A green "online" chip in the top bar shows the current number of people on the site, updating live for everyone (signed-in count, with total connections on hover). Visible on the title screen and every page.

## Admin — Analytics
New Analytics tab: signed-in now, total connections, accounts, coins in the economy, active users (24h / 7d / 30d), new signups, 14-day signup and games-opened charts, and a most-played-games leaderboard. Game opens are counted server-side.

## Admin — Users (everyone, online first)
New Users tab lists every connection online at the top, then all accounts (most recent first), searchable. "Manage" opens a full card: coins, XP, rank, device, invite code, titles, ban status and flags, plus actions — add/set coins, set XP, grant/remove titles, ban (1d/7d/forever with category + reason), unban, force sign-out, kick + 10-min IP block, and device ban/unban.

## Admin — Site control
- **Maintenance mode:** turn it on with a custom message; everyone except staff is blocked from signing in or playing and sees your message full-screen. Staff keep full access.
- **Announcement popup:** broadcast a banner to everyone for a chosen number of seconds.
- **Global chat:** clear a channel, or set a per-channel slow mode (seconds between messages; staff exempt).
- **Flagged-name watch list:** see below.

## Admin — Games & economy
- **Games:** hide any library game, or add your own by name + URL (+ optional category/thumbnail); changes apply to everyone immediately.
- **Daily chest tuning:** edit start-rarity weights, per-tap upgrade chances, coin ranges, and title/colour chances for all six rarities.
- **Canvas color prices:** set or reset the coin price of each premium canvas colour.

## Anti-alt name watch list
New accounts whose username contains a **ban keyword** are permanently device-banned on sight (not IP-banned) with the message: "Your account has been flagged, and you have been device banned because you're account is suspected to be owned by a banned user. If you believe this is a mistake, you can submit an appeal." New accounts containing a **flag keyword** are allowed but marked in the Users panel. Seeded with ban: `avik`, `rungta`; flag: `mateo`, `algo`. Both lists are editable in Admin → Site control (matching is case-insensitive, anywhere in the name).

## One account per device / IP controls
Device bans block new sign-ups and logins from that device (staff exempt). Persistent IP bans can be added/removed in the user manager; they survive restarts.

## Responsive top bar
The top bar now scrolls sideways instead of overflowing, so coins, the online count and your profile stay reachable on any screen size. The coin balance is width-capped so a big number can't push your profile off-screen.

---

# Update 4 — 750+ more games (Retro Bowl and the rest of the ScrollHub library)

Pulled the game catalog from the ScrollHub source and added **753 new games** that weren't already in the library — Retro Bowl, Retro Bowl College, Tomb of the Mask, Snow Rider 3D, Buckshot Roulette, and hundreds more. The library now lists ~1,359 games.

**How they load.** These games are hosted externally (the "semag" pack). Excalibur's player normally downloads a game's page straight from its host, but that only works when the host allows cross-origin requests (jsDelivr does). The new host doesn't, so there's now a small same-origin helper (`/gfetch`): when the direct download is blocked, the player fetches the game's page through Excalibur's server instead, then runs it sandboxed as before. The helper only fetches URLs that are actually in your game list — it validates against the library and blocks private/internal addresses, so it can't be used as an open web proxy.

**Thumbnails.** Game thumbnails can now be full URLs (the new games use the host's own icons), alongside the existing local `webgames/…` thumbnails.

**Notes / caveats.**
- The new games stream from `gospel.newcovenant-teaching.org`. If that host ever goes down or blocks the server, those games won't load (the built-in and Nexora-CDN games are unaffected). If you'd rather not depend on it, the long-term option is to self-host the game files — tell me and I'll set that up.
- A game that itself calls out to its own servers (online leaderboards, etc.) may have those calls blocked by the sandbox; self-contained games like Retro Bowl (which save locally) play fine.
- First load of each new game is fetched through your server and then cached for 10 minutes, so repeat plays are fast and light.

---

# Update 5 — performance: the menu no longer lags with 1,300+ games

The home screen and Library used to build a card (and generate art) for every single game at once, which stalled the menu once the library grew past a thousand games. Fixed:
- **Home shelf** is now a featured carousel (originals + a sample of library games, ~60) with an "All games" tile to the full Library — it no longer renders the entire catalog.
- **Home tiles use the game's real thumbnail** when it has one, instead of generating placeholder art for every tile.
- **Library renders in batches of 60** and loads the next batch as you scroll (via an on-screen sentinel), so opening it is instant no matter how many games there are. Search and category chips still filter the whole catalog.

---

# Update 6 — organized home, discovery features, bigger canvas palette

## A lot more canvas colors
Added **40 new premium canvas colors** (emerald, ruby, sapphire, coral, rose gold, grape, ember, twilight, plus animated ones like comet, prism and solar flare) — the canvas shop now has 58 premium colors on top of the base palette. Daily chests can award any of them, and their prices are editable in Admin → Games & economy.

## The home screen is now organized into shelves
Instead of one giant list, the menu now has a featured hero plus rows:
- **Continue playing** — games you opened recently (saved in your browser).
- **Your favourites** — star any game to collect it here.
- **New games** — a rotating sample of the 750+ newly added games.
- **Trending now** — the most-played/most-liked games right now.
- **Browse by category** — jump into the Library filtered to a category.

## Library: favourites, filters, sort, and NEW badges
- **Star button** on every card (and on the game page) — builds your Favourites.
- **Filters:** All · Favourites · New · Multiplayer.
- **Sort:** Featured · Newest first · A–Z.
- **NEW badges** on recently added games. The Library still loads in batches so it stays fast.

## Game pages with likes and play counts
Clicking a game now opens its page with a Play button, a **like** button and live **like + play counts**. Likes are per-account (one per game); play counts are tracked whenever a game is opened and also power the Trending row and the admin analytics.

## Daily quests, streaks, and achievements (Rewards)
- **Daily quests:** play 3 games, open your daily chest, place 15 canvas pixels — each pays coins, with a bonus for finishing all three. They reset every day.
- **Play streak:** a coin bonus that grows each day you come back.
- **Achievements:** badges for milestones (games played, favourites, titles earned, level, coins) that light up as you hit them.

---

# Update 7 — shorts, avatars, music

- **Shorts fixed:** videos now play on desktop (they showed nothing before) and on mobile, at each clip's true aspect ratio instead of a forced, squished landscape box. Added a clear 🔊 sound button with a "tap for sound" hint (shorts start muted because browsers require it, one tap turns sound on and remembers it).
- **Profile pictures persist:** your avatar used to vanish whenever the site redeployed, because uploaded images sat on disk that the host wipes on each update. Avatars are now also stored in the database, so they survive updates. (This applies going forward — re-upload once after deploying this build.)
- **Background music restored:** the music system was an empty stub, so the hub and games were silent. There's now synthesized, looping music (a calm hub theme, upbeat in-game themes) with a Music volume slider and on/off toggle in the sound menu.

## Update 8 — channel commands, threads, mentions, notifications, install

- **Slash commands** in server chat: `/me <action>`, `/shrug`, `/roll [max]`, `/coin`, `/help`.
- **#channel links**: type `#name` to jump to a channel in the current server.
- **Threads channel**: a channel where each post opens a thread. Replies stay inside the thread, with a Back link to the channel.
- **@mentions notify**: mentioned people get a notification. `@everyone` pings the server for staff. Posts in staff-only channels (such as announcements) notify members.
- **Notifications**: direct messages, incoming calls, mentions and announcements show in-app. When the tab is in the background, the browser shows a desktop or phone notification after you allow it.
- **Install app** button (bottom left) with steps for iPhone/iPad (Safari, Add to Home Screen) and Android, plus a notification opt-in. A web app manifest is served at `/manifest.webmanifest`.

Not in this update: notifications while the app is fully closed (needs Web Push with VAPID keys and a service worker).

## Update 9 — shorts sound and tap to play/pause

- Removed the menu background music and its Music and Background music sound settings.
- Shorts play with sound by default. If the browser blocks sound until you interact, the short starts muted and unmutes on your next tap.
- Tapping a short plays or pauses it. The sound button and "Tap for sound" hint are gone.

## Update 10 — install button removed

- Removed the "Install app" button and its popup. Notifications still work: the first tap after signing in asks once for permission.

## Update 11 — Web Push notifications

- Alerts (direct messages, calls, mentions, announcements) are sent as push notifications to subscribed devices, so they arrive when the app is closed.
- Subscriptions are saved per account (up to 5 devices). Devices that are no longer valid are removed automatically.
- The service worker is served at `/sw.js`. It stays quiet when a Excalibur window is already open, since the in-app alert shows there instead.
- iPhone and iPad: push only works for the app added to the Home Screen (iOS 16.4 or later). Signed-in users on iPhone in a normal Safari tab get a one-time tip to add it.
- Tapping a notification opens the site. It doesn't yet jump straight to the DM, channel or thread.

## Update 12 — app icon and push fixes

- New sword icon for the browser tab, the home screen (iOS and Android) and the install manifest.
- The owner can upload a custom icon, or reset to the sword, from Admin → Site (App icon). Uploads are saved in the database, so they survive redeploys.
- `/notifytest` (chat command) sends a test notification to your devices and reports the push service's reply. Use it to check alerts.
- Fixed: alerts are sent as push even when the connection looks open, so a phone that dropped its connection still gets them.
- A notification is not shown while a Excalibur window is focused; the in-app alert shows there instead.

## Update 13 — admin view and music for players

- Admin "Watch" now uses the same live video connection as livestreams (WebRTC), instead of sending a screenshot every half second. The view is smooth and matches the game.
- The admin can still click and type into the player's screen when Control is on.
- Admin music: if the browser blocks sound until the player taps, a "Tap to hear the admin's music" button appears at the top of the page. Tapping it starts the music.

## Update 14 — admin view reverted, admin music plays directly

- The admin Watch view is back to the screenshot viewer. The live video version was removed.
- Admin music plays on the player's page directly. There is no tap prompt; if the browser blocks it, the music starts on the player's next tap.

## Update 15 — shorts fix and music for everyone online

- Shorts: opening a shared shorts or video link no longer shows the full-screen intro, so the video can be tapped and plays right away.
- Shorts play with sound. Tapping the short pauses or plays it.
- Admin: Control panel → "Music for everyone online". Upload an audio file and press "Play for everyone" to play it for every player who is online. "Stop for everyone" ends it.

## Update 16 — music picker, sound library, editor music

- Admin music: "Choose audio file" is now a normal button, so the file picker works on phones.
- Admin sound library: every sound played for everyone is saved and listed under "Library" for all admins. Play any saved sound again, or remove it.
- All admins (not only the owner and co-owners) can play music for everyone online.
- Video editor: new "Music" tab. Add an audio file under the whole edit. It loops if shorter than the video, has a volume control, and is included in the export.

## Update 19 — shared admin and editor sound libraries, zoomable spectate

- Admin → Music (Shared audio library): upload a sound and "Add to library" to save it without playing. Play any saved sound for everyone online, or remove it. Visible to every admin.
- Video editor → Music → Sound library: any signed-in user can upload an audio file to the shared editor library and use it under the edit. Admins can remove a sound from it.
- The libraries start empty. Only sounds uploaded by users or admins are listed.
- Spectate: Zoom in, Zoom out and Fit buttons in the spectate view.

## Update 20 — admins can spectate guests

- Admin → Spy & tools → Online players now lists guests too, marked by their guest name and a short number. Watch works the same as for signed-in players.
- Guests appear only when they are connected. Direct messages, gifts and freezes still need a signed-in account.

## Update 21
- Admin Music tab on phones: "Choose from library" opens the shared library instead of the file picker. Each sound has Preview (plays on that phone only) and Play for everyone. Computers keep the file picker.

## Update 22
- Spectate tools: the Music button opens the shared library and plays the chosen song only for the person being watched. Works for guest users too. Stop music uses the same target.
- Server: adm.usermusic accepts a guest gid, and only plays sounds from the library.

## Update 23
- Song picker in spectate tools and on phones now has an Upload a song button. Uploads go into the shared library.

## Update 24
- Song picker: Play for everyone and Remove buttons on each library sound (Remove asks first).
