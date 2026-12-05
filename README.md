Excalibur is peak am i right or am i right

## What's on the site

- **Games**: every game in `games.json` is free.
- **Watch** (like YouTube): videos, Shorts (swipe through them), live streams, upcoming streams, Subscriptions, Saved and Liked. Press **Create** to import a video or post a clip you recorded.
- **Channels**: every account is a channel. You can change your icon (a letter, an emoji or your own picture), banner and description. Channels show subscribers, likes and views. A channel can sell a **channel pass** (the owner sets the coin price and keeps 90%) that unlocks the channel's own emotes and GIFs in its streams. Owners can add channel moderators, ban people from the channel, and schedule streams that people can ask to be reminded about.
- **Going live**: open a game and press **Go live**. Streams start **unlisted** (only people with the code or an invite can join), and you can make them public. Viewers watch the game at full quality, join **voice chat**, chat with emoji, and send floating reactions. The host and moderators can give anyone a controller (Player 1, Player 2, or full controls with clicks and taps), let everyone control at once, time people out, kick them or ban them. Phones get an on-screen gamepad. Winner stays on.
- **Video editor**: trim and split clips, join several clips, add text (fonts, outline, box, animations) and stickers, add music (5 built-in tracks or your own file), filters, brightness/contrast/color, speed, fades, and landscape, vertical or square. Includes undo/redo. Export posts it.
- **Clips**: press **Record** while you're live or watching to save a video (up to 10 minutes) or a Short (vertical, up to 60 seconds). Clips record everyone's voices and show the people in the stream in the top-left corner, lit up while they talk.
- **Social**: works like Discord. You have servers, text and voice channels, DMs, group chats and calls, and you can **DM invites** to streams, servers, videos and channels.
- **Canvas**: a 256×256 board for the whole site, like r/place. Coins buy special colors in the **Canvas shop**: shiny solids, gradients and animated ones.
- **Admin** (owner and admins):
  - Site themes (winter, halloween, neon, party and more), a banner across the top, coin rain, giveaways, giving everyone coins, and confetti or fireworks on everyone's screen.
  - Private messages from the owner, redeem codes, the word filter, verified badges, and an Owner's pick on Watch.
  - Video moderation, Canvas tools, and closing any live stream.
- **Rewards**: players redeem codes here.

## Files

- `server.js`: accounts, coins, friends, DMs, calls, admin.
- `features.js`: servers, the Canvas, channels, videos, live streams and site events. `server.js` loads it.
- `xbridge.js`: runs inside web games (the ones loaded from jsDelivr) so they can go live: it hands their picture to the stream and presses viewers' keys. Those games stay sealed off from accounts.
- `webgames/`: thumbnails for the web games.
- `index.html`: the whole site.

## Settings (environment variables)

- `OWNER_PASSWORD` (12+ characters): turns on the owner account named `Owner`.
- `TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL` (or `METERED_DOMAIN` + `METERED_API_KEY`): a TURN server. Live streams and calls connect players directly. On school or other strict Wi-Fi that only works through a TURN server.
- `SUPABASE_URL` + `SUPABASE_KEY`: keep accounts, channels, servers and the Canvas when the host restarts.
- `DATA_DIR`: where videos, icons and emotes are saved (the `data/media` folder by default). On Render, add a **persistent disk** and point `DATA_DIR` at it, or uploaded videos disappear when the server restarts.
- `MEDIA_MAX_MB`: total space for uploads (10240, which is 10 GB, by default).
- `MAX_VIDEO_MB` / `MAX_SHORT_MB`: the biggest video and Short someone can upload (500 and 150 by default). Uploads are written straight to disk, so big files do not use up the server's memory.
