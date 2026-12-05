Excalibur is peak am i right or am i right

## What's on the site

- **Games**: every game in `games.json` is free. Open one from the Library.
- **Live (Play together)**: open a game and press **Play together** at the top. You get a 4-letter code. Friends type it on the Live tab (or open the link you copy) to watch your game live. You can give someone **Player 2** (their WASD or arrow keys become your arrow keys), **Player 1**, or **Full controls** (keys and mouse). Mark who won and the loser hands the controller to the next person in line (winner stays on).
- **Social**: works like Discord. Everyone is in the main **Excalibur** server (announcements, general, games, looking-for-group, memes, canvas, and three voice channels). Anyone signed in can make their own server, share its invite code, add text and voice channels, and pick admins. It also has friends, DMs and group chats with calls and screen sharing, plus replies, reactions, edits, @mentions and typing indicators.
- **Canvas**: one 256×256 pixel board for the whole site, like r/place. Signed-in players place one pixel every 15 seconds (the owner can change this).
- **Admin**: the owner and admins get a **Canvas & rooms** tab (cooldown, lock, clear an area, wipe) and can close any live room. Staff can delete messages in any server.

## Files

- `server.js`: accounts, coins, friends, DMs, calls, admin.
- `features.js`: servers, the Canvas and Play together. `server.js` loads it.
- `index.html`: the whole site.

## Settings (environment variables)

- `OWNER_PASSWORD` (12+ characters): turns on the owner account named `Owner`.
- `TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL` (or `METERED_DOMAIN` + `METERED_API_KEY`): a TURN server. Calls and Play together connect players directly. On school or other strict Wi-Fi that only works through a TURN server.
- `SUPABASE_URL` + `SUPABASE_KEY`: keep accounts, servers and the Canvas when the host restarts.
