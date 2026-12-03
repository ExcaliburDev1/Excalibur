# Excalibur server

One small Node program (no dependencies) that serves the game page and runs everything online:
accounts, wallets and gifts, friends, global chat, rooms, voice signalling, reports and moderation,
the parties and the host-run multiplayer for Parkour and the shooter modes.

    node server.js          # then open http://localhost:8080 in two browsers

## The site
- **Intro:** the first time someone opens the site, the name EXCALIBUR fades in letter by letter over black with a gold line; any key, click, tap or controller button continues. Later visits play a shorter version. **Settings > Start screen** turns it off or plays it again.
- **Tour:** after the first intro, five short steps point at the game row, Play, the sections, coins and the profile button. **Settings > Start screen > Show the tour again** repeats it.
- **Home** is a console-style menu. The row at the top holds every game. Move along it with the arrow keys, a controller (d-pad or stick; A plays, Y opens details) or by tapping. The background is the selected game's own map, painted by the game with a few players standing in it (library games use their picture). **Play** starts the game; the round button opens its page with how to play. Below: today's streak, quests and cosmetics.
- **Top bar:** Games, Library, Store, Web, Social (friends, group chats, calls and public chat) and Rewards. On the right: search, sound, Settings, your coins (opens Rewards), your profile (a gold ring shows level progress; the menu has Account, your name, Cosmetics, Settings and Admin for staff) and the clock. Phones get a bottom bar instead.
- **Look:** black and near-black surfaces with gold for whatever is selected or is the main action. The header is just the word EXCALIBUR. Big titles use Unbounded, everything else Figtree (both from Google Fonts). Icons are drawn as SVG. The site and the games no longer use emoji: items, animals, slot symbols, trails, kill effects and the battle bus are drawn.
- **Menu sounds:** the site plays PS5-style menu sounds from a folder named `sounds` next to `server.js` (see *Menu sounds* below).
- **Game art:** the original games share one map style: square tiles (checkered grass with tufts and flowers, cobblestone, planks, sand, asphalt, carpet), islands with rounded corners and a dirt cliff with hanging vines under every edge that faces down, foam where land meets water, and everything outlined in dark slate. Players keep the Excalibur bean. The ground is painted in 512-pixel pieces as you move and kept in memory, so big maps stay smooth.
- **Game HUD:** inside the games the panels are chunky: dark rounded boxes with a thick outline and a drop shadow, Nunito for numbers and names, gold for what matters (your name, your place, the selected slot). The minimap sits bottom right. The arena games show more of the map than before.

## Menu sounds
Put a folder named `sounds` next to `server.js` (or next to the page if you open the HTML file directly) with these nine files, spelled exactly like this:

    Control Center_Off.mp3   Control Center_On.mp3
    Navigation.mp3           Navigation_Back.mp3      Navigation_Enter.mp3
    Prompt.mp3               Prompt_Back.mp3          Prompt_Enter.mp3
    Trophy_Notification.mp3

Moving along the game row plays *Navigation*, opening something plays *Navigation_Enter*, going back plays *Navigation_Back*, dialogs use the *Prompt* sounds, the sound and settings panels use *Control Center*, and quests, level-ups and wins play *Trophy_Notification*. The server serves the folder at `/sounds/`. If a file is missing the site stays silent for that sound. **Settings > Audio** has a *Menu sounds* volume and an on/off switch.

## The lobby
The hub is a large floating island in the sky (about 3,800 by 2,500 pixels): a cobblestone plaza with a fountain in the middle, lamp posts, benches and flower beds, four big buildings along the top (**Arena**, **Parkour**, **Cosmetics**, **Trading Post**, each with a sign and a badge over the door), paths to the **Casino** ring, the **chess table** and the **Party** ring, and woods all around, with a dirt cliff under the island and little islets floating nearby. The ground is made of square tiles like the other maps. Gems (3 coins) and gold chests (15 coins) are scattered around and come back after a while.

## Put it on Render
1. Put this folder in a GitHub repository (the folder is the repo root).
2. Render: **New > Web Service**, connect the repository. Runtime **Node**, build command empty, start command `node server.js`, health check path `/healthz`.
3. Add the environment variables below (at least `ADMIN_TOKEN`, and Supabase if you want accounts to survive restarts).
4. Open your `.onrender.com` address. The dot in the room bar turns green when you are online.

## Environment variables
| Name | What it does |
| --- | --- |
| `OWNER_PASSWORD` | Creates the account named `Owner` with this password (12+ characters) and turns on the in-game **Admin** tab for that account only. |
| `OWNER_USERNAME` | Optional: use a different name for the owner account (default `Owner`). |
| `ADMIN_TOKEN` | Turns on the web page `/admin` (reports) and the token endpoints. Use a long random value. |
| `SUPABASE_URL`, `SUPABASE_KEY` | Store accounts in Supabase (below). Use the **service_role** key and keep it secret. |
| `DATA_DIR` | Where `accounts.json` lives when Supabase is not used (default `./data`). |
| `EMAIL_API_KEY`, `EMAIL_FROM` | Send email through Resend (below). |
| `EMAIL_API_URL` | Another provider that accepts the same JSON (default `https://api.resend.com/emails`). |
| `MAIL_DEV=1` | No provider yet? Emails are printed in the log and shown at `/admin/outbox`. Testing only. |
| `ALLOWED_ORIGINS` | Comma separated list of sites allowed to connect, e.g. `https://excalibur.onrender.com`. Empty means any. |
| `METERED_DOMAIN`, `METERED_API_KEY` | Free TURN servers for voice from metered.ca (see Voice). |
| `CF_TURN_KEY_ID`, `CF_TURN_API_TOKEN` | Or Cloudflare's TURN service. |
| `TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL` | Or any TURN server you run or rent. `TURN_URL` can hold several addresses separated by commas. |
| `ICE_SERVERS` | Advanced: a full JSON list of WebRTC servers. |
| `TRUST_PROXY` | Leave on behind Render. `0` if the server is directly on the internet. |

## Changing environment variables on Render
1. dashboard.render.com, click your service.
2. Left sidebar: **Environment**.
3. **Add Environment Variable**, type the name in **Key** and the value in **Value** (repeat for more).
4. **Save Changes**. Render redeploys automatically; watch the **Logs** tab for the startup lines.

## The Owner admin panel
Set `OWNER_PASSWORD` (12+ characters). On the next start the log says `Admin panel: on`. Sign in on the Account page with the username `Owner` and that password, and an **Admin** tab appears.
Only that account sees it, nobody else can register the name `Owner`, and requests from anyone else get no answer at all.
- **Overview:** live status (saving, email, voice), give coins to anyone including yourself, send an announcement, and see who is connected (with Kick).
- **Players:** look up an account, add or set coins, unlock every cosmetic, ban (1 hour up to permanent) or lift a ban, mute or unmute.
- **Chat:** delete single messages or clear a global channel; everyone sees it disappear live.
- **Reports:** read the evidence and Dismiss, Mute for an hour, or Ban for a day.
- **Audit log:** a record of everything you did.

The owner account cannot be banned, muted or kicked. If you change `OWNER_PASSWORD`, the owner's password changes at the next restart. If an account called Owner already existed
(someone registered it before this feature), it is taken over: its password is reset and its email removed. There is no two-factor sign-in, so use a long password; five wrong guesses lock the account for five minutes.

### Admins and rainbow nametags
The owner can make anyone an admin: Admin tab > Players > look the person up > **Make admin** (and **Remove admin** to undo it; it takes effect live, no reload).
- The owner and every admin get an **animated rainbow nametag** in the lobby and casino, in the People list, in global chat and in the sidebar.
- Admins get a limited Admin tab: they can see who is online, look up players, **mute, ban and kick** normal players, **delete or clear chat messages**, and handle reports.
- Admins **cannot** give coins, unlock cosmetics, send announcements or make other admins, cannot see IP addresses or emails, and cannot moderate the owner or other admins. Only the owner can ban an admin.
- The audit log records who did what.

## Saving accounts (Supabase)
Render's free plan wipes its disk on every restart, which would delete every account. Supabase's free plan fixes that.
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase.sql` (one table, locked to your server).
3. Project Settings > API: copy the **Project URL** into `SUPABASE_URL` and the **service_role** key into `SUPABASE_KEY`.
4. Redeploy. The log says `Accounts loaded from Supabase` on start.

The server saves a few seconds after any change. If Supabase cannot be reached when the server starts, it exits instead of running
on an empty database (which could overwrite your real data); Render then restarts it and tries again.
**If it does not start,** open the **Logs** tab: the line after `Supabase load failed:` says what is wrong.
- *rejected the key*: use the **service_role** (or "secret", `sb_secret_...`) key from Project Settings > API, not the anon/publishable key. Paste it with no spaces.
- *kv table was not found*: run `supabase.sql` in the SQL Editor, then restart.
- *host could not be found*: `SUPABASE_URL` has a typo; it should look like `https://abcdxyz.supabase.co`.
After it is running, the Admin overview shows whether saving is working, and shows the reason in red if it stops.
Supabase free projects pause after about a week with no activity; restore the project from its dashboard if that happens.

Without Supabase, accounts are kept in `accounts.json`, which only survives on a paid Render plan with a Persistent Disk (set `DATA_DIR` to its mount path).

## Email (verification, sign in, password reset)
1. Create an account at resend.com and an API key. For quick tests you can send from `onboarding@resend.dev` (it only delivers to your own address);
   to email everyone, verify a domain with Resend.
2. Set `EMAIL_API_KEY` and `EMAIL_FROM` (for example `Excalibur <noreply@yourdomain.com>`).
3. Players add an email on the Account page, type the 6-digit code they receive, and from then on can sign in with it and use **Forgot password?**.

Codes work for 15 minutes and 5 tries. A reset signs out every session and emails a "your password was changed" notice. The reset form gives the same answer
whether or not the account exists, so it cannot be used to look up usernames. If no email provider is configured the Account page says so.

## Multiplayer games
Every game opens an online intermission (up to 50 players in Battle Royale; 16 in Capture the Flag, Gun Game and Hide and Seek; 8 in Parkour, the Tournament, Bed Wars and Kart Racing). The room's **master client** is the host: the first player in. The host's browser runs the whole game and sends snapshots (about 20 a second); everyone else sends their inputs and draws what the host says. **If the host leaves, the game does not end:** the server hands the host role to the next player, whose browser takes over the bots, the clock and the world from what it was already showing. Empty slots are filled with bots when the timer runs out.

- **Parkour:** each player moves their own runner; the host runs the bots, the clock and the results.
- **Bed Wars:** four teams of two, each on its own floating island with a bed, a generator (iron and gold) and a shop. Gem islands sit on the corners and a middle island makes gold and gems. Buy planks and stone, guns, armor and medkits; right-click or Q places a block where you aim (over the sky it makes a bridge). Shots break blocks and beds. While your bed stands you come back after dying; once it is gone you are out. Last team with anyone left wins (15-minute limit). Bots farm, wall in their bed, buy guns and bridge over to rush.
- **Kart Racing:** eight karts, three laps, on one of three tracks (Sunny Circuit, Hairpin Hills, Lakeside Loop) laid as asphalt tiles with red and white kerbs on a grass island. The kart turns toward the way you press and speeds up while you hold it; off the road it is slow. Hold SPACE (or the mouse button, or DRIFT on a phone) through a bend to drift: blue sparks give a short boost when you let go, orange a long one. Orange pads boost you. **?** boxes give an item, used with E: **Turbo**, **Bumper** (knocks karts near you aside) or **Shield** (bumpers cannot touch you). R puts you back on the road. The race ends when every player has finished, or 30 seconds after the winner. Coins: 320 for 1st down to 60 for 8th, 40 if you did not finish. Bots drift, use items and keep the pack together.
- **Tournament:** a bracket of eight in a big stone coliseum (about 6,800 pixels across) with pillars, walls and a crowd in the stands. A storm closes in so every duel ends.
- **Capture the Flag:** 8 against 8 on a 10,000 by 6,400 island: two stone forts with gates and corner towers, a village, ruins, forests and roads. First to three, or the best score after seven minutes.
- **Battle Royale:** up to 50 fighters (bots fill the rest) ride a bus over a 13,000-pixel island with 26 named towns, roads, fields and forests, land in towns, loot chests and stay inside the shrinking storm. **Players who join from the same party are one team** (green rings and names, no friendly fire, the last team standing wins); everyone else plays alone.
- **Gun Game:** up to 16 players in a large container yard with sheds, stacked containers, crates, barriers and barrels. Every kill upgrades your gun through a **30-level ladder** (pistol, blaster, revolver, Uzi, compact SMG, SMG, P90, drum SMG, shotgun, sawed-off, double barrel, auto shotgun, carbine, rifle, assault rifle, battle rifle, plasma rifle, machine gun, minigun, nail gun, laser rifle, flamethrower, semi-auto rifle, marksman rifle, sniper, heavy sniper, crossbow, railgun, hand cannon, Golden Gun), each with its own look and bullet colour. Nine minutes; the leader wins if nobody finishes. Most of these guns also drop as loot in Battle Royale.
- **Bots** come in four skill tiers (Rookie, Regular, Skilled, Elite; the coloured dot by their name). Bots fire at their gun's full rate and do full damage, like a player holding the trigger. A bot only notices you when you would be on its own screen and nothing blocks the view. Better bots react faster, aim steadier, lead moving targets and switch to the right gun. Bots walk in and out of houses through the door and go around houses instead of into their walls.
- **Houses** show where the door is with a lit doorway on the roof edge.
- **Hide and Seek:** two fixed maps (a park with a fountain and a casino hall) chosen at random; they are identical every game. Hiders pick one object from the map (slot machine, tree, bench, lamp post...) and cannot switch. Hiders must whistle (F) when their timer says so, or they are highlighted in red. Seekers lose a third of their health for shooting a decoy. **Seeker bots** do not know where anyone is: when a hider whistles they hunt around the sound for a while, checking the objects there. A hider who does not match the objects around them (no object of the same kind nearby), who moves while a seeker is looking, or who skipped a whistle gets shot; a hider who blends in is only shot on a lucky guess.
- Bots in the gun modes are deliberately weak (poor aim, slow reactions, half damage, slower fire).
- Bed Wars and Kart Racing run on the same host-and-snapshot system as the shooters, so they work online with friends, with bots filling empty places.
- Controls in the shooters: WASD to move, mouse to aim and shoot, R reload, E pick up, 1-4 or the wheel to switch guns. On phones the on-screen joystick and buttons are used.
- Rewards: coins for rounds won, captures, eliminations and the final result.

## Parties
In the lobby, open **Party**: create a party (you get a 5-letter code), join with a code, or invite an online friend by name (they get a popup **and** a direct message with a yellow **Join party** button). The leader can tick **Allow friends to join**: friends of the leader then see **Join party** next to the leader's name in their Friends list. The party leader picks a game and starts it for everyone. Party members who find a match automatically land in the same room. Parties live on the server and need it to be running.

## Direct messages
Friends can message each other from the Friends page (**Message**). Messages are up to 300 characters, filtered like chat, rate limited (6 per 10 seconds) and blocked for muted players. Unread messages show as a red number on Friends. **The Invite** button in a conversation sends a party invite (making a party first if needed).
Messages are kept on the server (the last 60 per conversation, up to 800 conversations, saved with the accounts) so the **owner and admins can check they are safe**: Admin > **Messages** lists conversations (filter by username) and opens one; every conversation opened is written to the audit log. The message window tells players their messages can be reviewed.

## Wheel of Fortune (owner event)
Admin > **Event** > *Start the event* sends **every player who is online** into one room (up to 40): they get a 5-second notice and are moved in, and anyone who connects while it runs joins too. Everyone stands on a white floating island with pillars; the owner sits on a throne on a floating balcony above it, watches, and has the **Spin the wheel** button. The wheel has twelve slots (the old Boss Wave slot is now a second Hide and Seek slot):
- **Parkour** and **Hardcore Parkour**: everyone races one round on a random stage; the last runner (or everyone the fire catches) is out.
- **Hide and Seek**: every player hides, three near-perfect seeker bots hunt for 30 seconds; found players are out, and it repeats until one player is left.
- **Random Elimination**, **Double Elimination**, **Vote Elimination** (two random players, everyone votes for 15 seconds), **Owner's Choice**, **Revive** (someone who is out comes back), **Immunity** (saved from the next elimination) and **Respin**.
If a result would knock everyone out, nobody is out. The last player left wins (1,500 coins). Players who are out watch as spectators. The event ends when the owner presses *End event* or leaves; the owner's browser runs it, so keep that tab open.

## Rewards
The **Rewards** page (and the home screen) has a **daily streak** (50 to 400 coins over seven days, a free crate on day 7), **three daily quests** (play games, eliminations, wins, Parkour rounds, mining, zombies and more; finishing all three gives a free crate), **mystery crates** (300 coins or free, always a cosmetic you do not own: Common 60%, Rare 28%, Epic 10%, Legendary 2%) and a **level road** (every 5 levels: coins and a crate). For guests these live in the browser. For accounts they live on the server: the streak, crates, level rewards, quest payouts and crate rolls are all decided there.

## Looks and cosmetics
- New character model (a calmer, more normal face; same body shape). The original is kept: Cosmetics > Character > **Classic** switches back on your screen.
- Every hat was redrawn; there are 13 new items (patterned skins like Camo, Tiger, Carbon, Marble, Lava, Galaxy and Circuit; Beret, Ninja band, Cowboy hat, Viking and Knight helmets, Space helmet), new trails and kill effects.
- **Trails show for everyone in every mode**, and **kill effects play in every shooter**. Players' patterns, trails and kill effects are sent with their profile.
- Crates and the Cosmetics window open from the home screen and the profile menu.

## Full-screen games
Games take the whole page on every device: the canvas fills the screen, the view follows the screen's shape (a phone held upright sees more of the map instead of a small 16:9 box), and the title bar shrinks to floating **Voice** and **Exit** buttons. On phones the browser goes full screen where it allows it, and tap highlights, text selection and long-press menus are turned off.

## Parkour: Classic and Hardcore
Courses are built from grass-topped dirt blocks in the tile style; the Classic backgrounds are bright (sunny hills, golden dunes, a candy town, twilight peaks) with a couple of night skies, and Hardcore keeps its 20 dark ones.
Both modes are in the Parkour lobby (online, the host picks; offline, you pick). The choice is remembered.
- **Classic:** eight runners on a random course that gets harder every round. The last runner to finish each round is out.
- **Hardcore:** nobody is eliminated for finishing last. Instead a **wall of fire** sweeps through the level after a few seconds and eliminates anyone it catches. Its speed is a share of a runner's top speed: 50% in round 1, about 70% by round 5, 88% by round 10, 97% by round 15 and 100% from round 18 or so, so it gains fast at first and then more slowly. The speed stays the same within a round.
  Runners are 80% faster than in classic (414 px/s instead of 230 px/s). **Everyone has exactly the same speed, bots included.** The maps are much longer (about 9,000 px in round 1, over 40,000 px in round 20) and use a harsher mix of obstacles. Each of the 20 rounds has its own background, and the whole look is dark red. The game ends after round 20. If the last survivors are all caught in the same round, or several clear round 20, a **tiebreaker round** decides it (first to the finish wins, otherwise whoever got furthest).
  New blocks: **spikes**, **phantom** floors that give way almost at once, **dash** pads (a burst of extra speed), **float** pads (a super-jump), and **saws** (moving circular saws that kill on touch). Lava platforms and spike platforms always leave room to take off after you land.
  Coins: 30 per round cleared, plus 400 for winning and 300 for clearing all 20.
- **Classic bots** no longer step backwards for a run-up. Each has its own habits: some hop a lot even on flat ground, and skilled bots tend to hop across backwards conveyors while others walk through. Weaker classic bots run a bit slower than you.
- **Hardcore bots** are much stronger than classic ones: very high skill, almost no mistakes, and half the random hopping. They run at exactly the same speed as you. The one thing they get that you do not is a faster respawn (0.35 s instead of 0.9 s). In simulated games (one course per round) they cleared rounds 3, 6 and 9 with all seven bots, round 12 with five, round 14 with six, round 17 with three and round 20 with two, so roughly half are still running in round 15. These are single samples, so expect variation.
- Online, the host's browser runs the bots, the clock, the fire and the results (same as before); every player sees the same map and fire.

Hardcore maps were tuned with simulated bot runs, and the later rounds get steadily harder (round 20 is meant to be brutal).
Very rarely a generated stretch is nastier than it should be; reporting the round number helps.

## Game library (your own game files)
Game folders sit next to `server.js` (or in the folder named by `GAMES_DIR`), and `games.json` lists them:

    {
      "folders": ["js"],
      "games": [
        {"name": "Drift Boss", "path": "drift-boss/driftboss.html", "thumb": "drift-boss/icon.png", "cat": "Racing", "price": 0},
        {"name": "Gun Mayhem 2", "path": "gunmayhem/gunmayhem.html", "thumb": "gunmayhem/icon.png", "cat": "Action", "price": 500}
      ]
    }

- **The game folders must be in the repo** next to `server.js` (or in `GAMES_DIR`). A game whose folder is missing shows "Not Found".
- `price` is what the game costs in coins in the **Store**. `0` (or no `price`) means free.
- `path` is the page that starts the game, `thumb` is its picture, `cat` puts it in a category chip on the Games page (optional), `desc` is optional.
- Each game shows as a card with its picture; clicking it opens the game full page in a frame, with Exit at the top. Old V1 game pages have their header, stars and footer hidden automatically, so only the game shows.
- The server only serves the folders that `games.json` names (plus `folders`, which is for shared folders the games load from, like `js`), the `icons` folder and the site itself. `server.js`, the data folder, `.git` and every other file stay private.
- Files are sent with caching (repeat visits load from the browser) and byte ranges (big audio and video start quickly). Edit `games.json` and the site picks it up within 15 seconds, no restart needed.

### Web games
An entry can use `url` instead of `path`: the game is a page on the web (for example on jsDelivr). The site opens it through `/play.html`, which loads the page into a sandboxed frame and keeps the game's saves in your browser. The `webgames` folder holds the pictures for these (`"thumb": "webgames/....webp"`), so put the `webgames` folder next to `server.js` with `games.json`. The included `games.json` lists about 600 of them in categories; the Games page shows a chip for every category with at least 8 games.

    {"name": "Zuma Shooter", "url": "https://cdn.jsdelivr.net/gh/.../clzumashooter.html", "thumb": "webgames/clzumashooter.webp", "cat": "Puzzle", "price": 0}

## Store (buying games with coins)
- The **Store** tab lists every library game: the ones that cost coins under *For sale*, and the free and bought ones under *Free and owned*. Buying needs an account; the server checks the price in `games.json`, takes the coins and saves the game on the account (`econ.game`). A game that costs coins shows a lock and its price on its Library card until it is bought.
- **Paid games are locked on the server too.** The folder of a game with a price only loads with a short pass the site asks for when an owner opens the game (`econ.ticket`; the pass lasts 12 hours and is kept as a cookie for that folder). Without it the page shows "This game is in the Store". Pictures (`thumb`) stay public so the Store can show them. A folder that is listed in `folders` or used by more than one game is never locked.
- The owner and admins can open every game without buying it.
- Changing a price in `games.json` takes effect within 15 seconds. Players who already bought a game keep it.

## Web
The **Web** tab is a simple tabbed browser: up to 8 tabs, back and forward (for addresses you opened from the bar), reload, a button that opens the page in a normal browser tab, and shortcuts you add with **+** (shown on a new tab). Type an address or words to search (DuckDuckGo). Pages load straight from their own site inside Excalibur, so many big sites (Google, YouTube, most social and banking sites) refuse to show inside another page; use the open-in-a-new-tab button for those. Tabs and shortcuts are remembered in your browser.

## Settings
**Settings** (the sliders button in the top bar):
- **Tab name and icon**: type any tab name and pick an icon. The icons are the `.ico`/`.png`/`.svg` files in the site's `icons` folder; players can also use their own picture (under 200 KB). It is saved in that browser and applied on every visit.
- **Open in about:blank**: opens the site in a new tab whose address is about:blank, with that tab name and icon; the site runs inside it, the same as normal (accounts, chat, voice and games all work).

## Group chats
**Friends > Group chats > ＋ New group chat**: a name and up to 11 friends. Everyone in the group can message, send a party invite (the party button), add their own friends (12 people at most), rename it and leave; the owner can also remove people (the settings button in the chat window). The last 100 messages are kept on the server like DMs.

## Calls (DMs and group chats)
The phone button in a DM, on a friend's row, or on a group chat starts a call; the other people get an incoming-call banner with a ringtone for 30 seconds (the red button declines, the green one answers). If a call is already going on, the button says **Join**.
- **The call screen**: everyone's bubble lights up green while they talk; buttons to mute, share your screen, invite everyone in the call to your party, ring everyone again and add people (groups), open the chat, and leave. A DM call ends when one of you leaves; a group call goes on until the last person leaves.
- **The small window**: The arrow at the top left shrinks the call to a small floating window (like iOS). It shows whoever is talking, or the shared screen if someone is sharing. Drag it anywhere and it settles on the nearest side; fling or drag it off a side and it tucks away into a small green tab (tap the tab to bring it back). Tap the window to open the call again.
- **Screen sharing**: shares a tab, a window or your screen. If more than one person shares, buttons above the call pick whose screen to watch.
- **Letting someone use your screen**: someone watching your share presses **Ask to control**. You see the request in the call and choose **Allow** or **Deny**; **Remove** takes control back at any time, and stopping the share ends it for everyone. While they control it, you see their pointer with their name, and their mouse, wheel and keys reach the game you are playing on this site. They cannot click the site's menus, the Exit bar, dialogs, chats or the call itself, and nothing outside this tab. For their clicks to land in the right place, share **this tab** (the browser offers it first); Allow is greyed out when you share a window or your whole screen.
- Voice and video go directly between players (WebRTC), the same as the game voice chat; the server only rings people and passes the connection messages. Players on strict networks need the TURN server set up (see Voice chat). Calls hold up to 12 people; with many people sharing at once, each person's upload is the limit.

## Disguise (staff)
**Admin > Disguise** (owner and admins):
- **Rainbow name**: hide or show your rainbow name in rooms and the global chat.
- **Disguise as a bot**: picks a bot name and that bot's look the same way the game makes its bots (or pick the name yourself). Other players then see you with the bot's name and look, a blue name and the BOT tag, in the lobby, the casino, chat bubbles and matches (you still play as yourself; only the name and look change). Your own screen shows the disguise too. **Stop the disguise** goes back to normal. It is saved on your account until you stop it.
Staff still see the real account in the admin panel, and the audit log records every change.

## Staff item spawns
The **Hold to spawn** and **Rain** staff effects are made on the server for signed-in players: while the effect is on, the page asks for items, the server makes each one (place, gem or gold chest, value) and pays only for items it made, once, within 35 seconds. Up to 20,000 coins a day can come from spawned items. Guests (whose coins only live in their browser) still get them locally.

## Testing the anti-cheat
`hackmenu.js` (not part of the site) is a test kit: paste it into an Apple Shortcuts **Run JavaScript on Webpage** action (Safari share sheet on the site), or into a desktop browser's console. It opens a panel with one button per cheat (coins, speed, fly/god, fake owner flag, reward and jackpot claims, unowned items, clock speed-up, rigged random, teleporting, fake host messages, replaced functions, injected script) and says whether each change stuck or was undone. **Use a normal test account**: staff accounts are never flagged. Results show up in Admin > Anti-cheat.

## Coins live on the server
Signed in, the browser never decides a balance. Coins, XP, owned items, crates, the daily streak and level rewards are stored only on the server, and the page keeps them in memory (nothing about an account's wallet is written to the browser's storage).
- **New accounts start fresh with 100 coins.** A guest's coins stay with the guest, so the old trick (pile up coins, sign out, make a new account, gift them to your main) is gone.
- Games *ask* for rewards with `econ.earn {why, n}`. Each kind has a most-per-claim, a shortest gap between claims and a total of 6,000 coins a day from games: playing 2 every 25 s; a match 600 every 20 s; Parkour 1,200 every 25 s; chess 50; lobby gems 15 (75 with the staff gold effect), 800 a day; quests 200, three a day.
- The shop (`econ.buy`, prices in `server.js` → `COSP`), crates (`econ.crate`), the daily streak (`econ.daily`) and level rewards (`econ.level`) are decided on the server.
- The casino runs on the server: slots, roulette, coin flip, blackjack, **Crash**, **Plinko** and **Mines** are dealt, spun and flipped there (`casino.*`). Crash keeps its crash point on the server and only tells the page when the line has crashed; Plinko's path and Mines' layout come from the server too. All three pay back about 97-99%. Poker is played against bots in the browser, so a table can pay back at most 4× the buy-in and 2,000 coins of winnings a day. Staff jackpots only work when staff turned them on for that player.
- The Wheel of Fortune prize (1,500) is paid by the server when the owner's game names the winner, and only to someone in the event room.
- Gifts need an account that is at least 3 days old and level 5 (staff are exempt).
- `wallet.sync` now only changes what you wear, and only to items you own.
Asking for more than a reward allows, or claiming much too fast, is flagged in Anti-cheat.

## Anti-cheat
**Replays recorded by the server.** When something looks like cheating, the server saves 30 seconds of what the room saw: every position, game message (match snapshots, the suspect's aim and fire inputs, kills), chat line, and who joined or left, exactly as it relayed them to the other players. Nothing runs in the suspect's browser for this, so they cannot see it, turn it off or fake it. If they are not in a game when flagged, it starts as soon as they join one (within 10 minutes). One replay per player every 10 minutes; the newest 30 are kept in `DATA_DIR/clips` (gzipped JSON, tens of KB each; on a free Render server they disappear on restart, the flags are saved with the accounts).

**Watching one.** Admin > Anti-cheat > **▶ Watch replay**. The game's own code redraws **the room's real map** (the same seed and round: the Gun Game warehouse, the Battle Royale island with its houses open, the Parkour course of that round, the lobby island, the casino floor), and the recorded players are put back on it with their looks, names, health and trails. The camera follows the suspect like the game does, with a minimap of the whole map. The suspect is ringed in red; their speed is shown next to the game's normal top speed and turns red when it is too fast. In shooters a line shows where everyone aims (yellow and bright for the suspect while firing), with the kill feed and chat along the bottom. Pause, scrub, ½×/1×/2×, zoom (game view, zoomed out, whole map), and **Save video** makes a .webm. **Ban…** opens the ban form with Cheating picked; **** dismisses it (the replay is deleted).
The Wheel of Fortune island is shown on a plain grid for now.

**What starts a replay**
- Server checks: coins asked for beyond a reward's limit or too fast; a casino jackpot nobody gave; wearing items you do not own; non-staff sending staff commands; game messages only the host sends (match snapshots, rounds, results) coming from someone who is not the host.
- Other players' games: someone moving far faster than the game allows, or teleporting again and again (lobby, casino, Parkour; players who had speed or flying from staff in the last hour are ignored).
- The page's own integrity checks (every 2 seconds): coins, XP, items or staff effects changed in the browser (they are put back to the server's values); the staff flag turned on in the browser; game functions such as `setCoins` or the network sender replaced; browser functions replaced (`performance.now`, `Date.now`, `requestAnimationFrame`, `Math.random`, `WebSocket.send` and others: what speed hacks and packet editors do); game functions called from the developer console, a userscript or an extension; `<script>` tags injected into the page.
- A **Cheating** report against a player in your room, or staff pressing **Record** in Admin > Overview.
Several reasons within 10 minutes are combined into one entry that lists all of them.
These checks only report; staff decide. The page checks can be removed by someone who rewrites the page, which is why the server's own checks and the replays do not depend on them. Browser extensions that add scripts to every page (some wallets and password managers do) can show up as "script injected", so look at the details before banning.

## Bans
A banned player can still sign in, but sees only the ban page:

> **You are banned.** Category · Reason · Time Left (a live countdown, or Permanent) · **[Click Here to appeal this ban.]**

If no reason is typed, the reason is "You have violated this sites rules, and have been banned. If you would like to appeal this ban, click the button below." Banning someone who is online closes their games and shows the page straight away.
Staff ban from Players (**Ban…**), Reports or Anti-cheat with a form: category (Cheating, Harassment, Inappropriate language, Scamming, Spam, Ban evasion, Other), reason, and 1 hour to 30 days or permanent.
**Appeals:** the player writes why the ban should be lifted. **Admin > Appeals** shows it with **Lift the ban** or **Keep banned**; keeping it can change the category and reason, and an optional reply is shown to the player. They can appeal again 24 hours later.

## Clicking a player
Click a player's name in chat, a name in the People list, a character in the lobby or casino, or the **** button at the top of any online game, and a menu opens with their avatar, **Add friend**, **Message**, **Invite to party** (makes a party if you have none), **Gift coins**, **Mute voice**, **Report**, **Block**, and **Buy their look** (buys the skin, hat, trail and kill effect they wear that you do not own, then puts them on).

## Staff tools inside games
Owner and admin accounts get a button in every game. Pick who an action applies to (**Me**, **Everyone**, or your **Whitelist**) and for how long, then use:
- **Mods:** speed (x1-x5), fly, size (other players see it), aimbot (in the shooters), gold rush (items pay 5x), and a reset. **Casino jackpot** (owner only) makes slots, roulette, blackjack and Texas Hold'em always win.
- **Events:** rain gold chests and gems, gold rush, speed day, fly party, giant day, tiny day, bot party.
- **Items:** hold the mouse in the lobby to spawn gems and gold chests that fly to you; spawn or remove roaming bots.
- **Poll:** write a question and two options, choose what happens if A or B wins, and everyone sees a voting machine pop up in the lobby with live counts. The winning outcome is applied to everyone.
- **Players:** kick players in your room, and manage the whitelist.

Effects aimed at other players go through the server (`admin.fx`, `admin.poll`), which checks that the sender is staff. Admins can do everything except the casino jackpot.

## Chess
Chess against the bot, or against someone in your lobby: sit at the chess table, pick *Play someone in my lobby*, challenge a player and they get an accept/decline popup. Colors are random, moves are relayed through the lobby, and there is a Resign button.

## Smoothness
While a game is open, the animated star background and the site underneath stop drawing, and the buttons floating over the game no longer use live blur (expensive on phones). Other players move smoothly when an update arrives late: they keep their last speed for up to 0.12 s instead of stopping and jumping. With the CPU slowed 4× in testing, Gun Game went from about 30 to 60 frames a second on desktop. Graphics quality is unchanged.

## Slow devices
Games always run at full quality: the automatic quality reduction in Parkour has been removed.

## Reports and moderation
Players report from the People list (or by clicking a name in global chat) with a reason and note; the recent chat is attached.
Three different reporters in an hour mute a player for 15 minutes automatically. Players can also Block someone, which hides their chat and mutes their voice on that device.
Open `/admin`, paste your `ADMIN_TOKEN`, and you can Dismiss, Mute for an hour, or Ban from multiplayer for 24 hours. Other admin endpoints:

    GET  /admin/status?token=T                      accounts, who is online, rooms and their masters
    POST /admin/kick?token=T&id=PLAYER_ID           disconnect and block an address for 10 minutes
    POST /admin/mute?token=T&name=USER&minutes=10   silence an account
    POST /admin/ban?token=T&name=USER&hours=24      ban an account (hours=0 lifts it)

## Voice chat
Peer to peer WebRTC; the server only passes the set-up messages, so audio never goes through it. Each player connects to up to 9 others.
**Voice works in every mode**: the floating **Voice** button next to Exit in every online game, and the room bar in the Hub and Casino. All voice is **proximity voice**: each voice comes from the speaker's side (left or right) and gets quieter with distance, until it is silent. In **Hide and Seek** hiders only hear hiders and seekers only hear seekers, and your microphone is not sent to the other team at all.
By default only Google's free **STUN** server is used, which works on many home connections but **not on strict networks (many schools, offices and mobile carriers)**. Those need a **TURN** server to relay the audio.

Easiest free option, Metered:
1. Make a free account at metered.ca and create an app.
2. Copy the app's domain (like `yourapp.metered.live`) and its API key from the dashboard.
3. On Render set `METERED_DOMAIN` and `METERED_API_KEY`. `METERED_DOMAIN` is just your app's domain, like `yourapp.metered.live`. (A bare `yourapp` or a pasted `https://yourapp.metered.live/dashboard` also works.)
   If the log says `could not look up the address`, the domain is misspelled; `Metered rejected the API key` means the key is wrong.
4. Admin > Overview should now say `Voice: Metered TURN`. If it says `STUN only`, check the Logs for `Voice: could not get TURN servers`.

Cloudflare's TURN service (`CF_TURN_KEY_ID`, `CF_TURN_API_TOKEN`) and your own server (`TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL`) work too.
In a room, the People list shows each voice connection's state, and if one fails you get a message saying why.
You need to allow the microphone in the browser, and the site must be on https (Render does this for you). Headphones avoid echo.

## Server messages added in V3
`dm.send`, `dm.invite`, `dm.history`, `dm.read`, `dm.list`; `party.open`, `party.joinfriend`; staff `admin.dms`, `admin.dmlog`; owner `admin.event`, `admin.eventend`; `admin.announce` takes `secs` (5 to 60) and is shown as a banner (`user.announce`). Polls carry who started them. Profiles carry `pat` (skin pattern), `tr` (trail), `kf` (kill effect) and `pt` (a party tag, not the join code). A new room kind `event` holds up to 40 players, and the owner is always its host.

## Server messages added in V6
`casino.crash` (`act`: `start` with `bet`, `tick`, `cash`), `casino.plinko` (`bet`, `risk`: `low`, `mid` or `high`), `casino.mines` (`act`: `start` with `bet` and `n` mines, `pick` with `i`, `cash`). New room kinds: `bedwars` and `racing` (8 each).

## Server messages added for the economy and anti-cheat
`gc.create`, `gc.list`, `gc.history`, `gc.send`, `gc.read`, `gc.invite`, `gc.add`, `gc.rename`, `gc.kick`, `gc.leave`; `call.start`, `call.join`, `call.decline`, `call.leave`, `call.signal`, `call.mute`, `call.share`, `call.ring` (server sends `call.ring`, `call.ringend`, `call.state`, `call.joined`, `call.left`, `call.declined`, `call.end`, `call.status`); `admin.disguise {rb, bot}`; `spawn.req`, `spawn.take` (server sends `spawn.items`, and `pupd` when someone's profile changes); `econ.earn`, `econ.daily`, `econ.level`, `econ.spend`, `econ.buy`, `econ.crate`, `econ.eventwin`, `casino.slots`, `casino.flip`, `casino.roulette`, `casino.bj`, `casino.poker` (answer: `econ.res`); `wallet.set` pushes the balance; `ban.appeal` (`appeal.res`); `ac.suspect` from other players (the server records replays itself); staff `admin.ac`, `admin.acclip`, `admin.acdismiss`, `admin.acrecord`, `admin.appeals`, `admin.appeal`; `admin.ban` takes `cat`, `reason`, `hours` or `perm`.

## Limits the server enforces
8 connections per address, 400 in all, 200 rooms, 5,000 accounts. Messages over 8 KB are refused; players sending far too many are slowed and then removed.
Sign-in, email and reset attempts are limited to 10 a minute per address; five wrong passwords lock an account for five minutes.
Gifts are 1 to 5,000 coins, 5,000 a day per sender. Chat is trimmed, stripped of markup, filtered (extend `BAD` in `server.js`) and rate limited.
Names, colors, positions, RPC names and sizes are validated.

## Honest limits
- The games themselves still run in players' browsers. A cheater cannot set their balance, but could fake winning matches; the per-reward caps and the 6,000-a-day limit bound how much that is worth, and it shows up in Anti-cheat.
- The movement checks run in other players' browsers, so they only see what those players see, and a recording can only be made while the player's page is open (a modified page can refuse to record).
- In the shooters the host has the best connection to the game. Other players predict their own movement and are corrected by the host, but shots are decided on the host.
- Crumbling platforms in Parkour react to your own runner only.
- Quest progress is counted in the browser; the server only limits what claiming quests can pay.
- Voice with many people is peer to peer: each player sends their microphone to everyone they can hear, so very large groups use a lot of upload.
- The Metered and Cloudflare TURN set-ups were tested against stand-in servers, not the real services (Cloudflare's request format is from memory), so check Admin > Overview after you set one.
- Rooms and global chat history are in memory and reset on restart.
- There is no two-factor sign-in.
- Email and Supabase were tested against stand-in servers, so the first real email and first real Supabase connection are worth trying out before you rely on them.
- A free Render instance sleeps after about 15 minutes with no visitors; the first visit afterwards takes around half a minute.
