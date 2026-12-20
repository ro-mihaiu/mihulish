# Mihulish

Mihulish is a multi-guild Discord utility and staff bot with a dark terminal-inspired identity and `#e91e63` accent.

## Status

The fresh implementation currently includes the foundation, guild-scoped SQLite storage, slash-command metadata, `/help`, LOA, SLOA, warnings, moderation actions, staff registration, expertise tag commands, and ticket claim command surface. Use slash commands in server channels.

`/update` shows the latest release changes. `/update version:v1.16.3` shows a stored release; the version field suggests available logs. Each release has an `updates/vX.Y.Z.json` file, and `updates/latest.json` is a copy of the newest release.

Ticket channels are intended to be recognized only inside each guild's configured Support category. Initial panel prefixes are `java`, `br`, `bug`, `report`, and `partnership`. Assignment is deliberately command-driven: staff use `/claim`, `/transfer`, or `/unclaim`. The final channel parsing and assignment persistence should be completed before production deployment.

## Farm link tracker

`/channels` (manager-only) configures three watched channels per guild: `video`, `world`, and `schematic`. The world and schematic channels are scanned for messages containing a `📪DN : <id>` marker plus a link (in plain content or embeds); the video channel is scanned for embeds whose URL is the video link, with the embed title stored verbatim as the farm's `video_title`. Bot messages are ignored unless their IDs are allowlisted via `FARM_RELAY_BOT_IDS` (comma-separated). Detections land in a staging list (`/farm suggestions`) rather than the live dataset; managers confirm them with `/farm add`, which upserts into the farms table (with a fixed-choice `type` from 20 farm types) and appends to a pending changelog. When a video link is set manually, Mihulish fetches the target page's oEmbed/OpenGraph title so `video_title` stays populated. `/farm list` (manager-only) filters by type, sorts by `created_at` descending, and paginates 10 farms per page with Previous/Next buttons. `/farm remove` deletes a farm, and `/farm export` posts a `.jsonl` attachment with a meta line carrying a rolling two-generation changelog (`changes.current` and `changes.previous`) followed by one farm record per line.

`/dn` is open to everyone: it looks up a farm by `dn` and DMs the user an embed titled with the stored `video_title`, linking to `https://theysix.ro-mihaiu.xyz/farm/java/<dn>`. It is rate limited to once per 2 minutes per user (across guilds, persisted in SQLite), and the cooldown only starts on a successful lookup — typos don't burn it. If DMs are closed, the link is replied in-channel instead.

## Setup

Requires Node.js 22.5 or newer. Copy `.env.example` to `.env` and set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `OWNER_ID` (your Discord user ID for global bot owner bypass across settings and staff commands). Use `DISCORD_GUILD_ID` only as an optional development shortcut for registering commands in one guild; leave it empty for global command registration when running on multiple servers. Run `npm install`, then `npm start`.

For `/ask`, enable AI API in Bot-Hosting's AI tab and restart the deployment so `OPENAI_BASE_URL`, `OPENAI_API_KEY`, and `BOTHOSTING_AI_MODEL` become available. The bot uses the selected default model. Keep the API key in environment variables; never post it in Discord or commit it to the repository.
An eligible Groq account holder may instead set `GROQ_API_KEY` in Bot-Hosting's Environment tab and restart the deployment. When present, `/ask` uses Groq's `openai/gpt-oss-120b` model instead of Bot-Hosting AI. The key must stay in the deployment environment, never in the repository or a Discord message.
`/ask` works in the TheySix `#quick-help` channel (`1581362528431374447`). It handles Minecraft and TheySix farm questions, searches the TheySix Wiki and Minecraft Wiki for related pages, and directs complex or unresolved issues to DM modmail. It rejects unrelated and mixed-topic requests and limits repeated AI calls per user. The bot stores each user's last 10 accepted questions and answers in SQLite and includes only relevant earlier exchanges when answering a follow-up; short follow-ups such as `Y=-10` can continue a recent farm question.

The database is SQLite at `DATABASE_URL` (default `data/mihulish.db`) and is created automatically. Never commit `.env` or the `data` directory.

## Per-guild settings

The database is SQLite at `DATABASE_URL` (default `data/mihulish.db`) and is created automatically. Never commit `.env` or the `data` directory.

## Per-guild settings

Server administrators configure each guild independently with `/settings`:

```text
/settings mute_role:@Muted support_category:#Support manager_role:@Managers log_channel:#mod-logs
```

Run `/settings` without options to view the current guild settings. These values are stored by guild ID in SQLite, so the same bot process can serve unrelated servers with different roles, channels, and ticket categories. The matching environment variables are deployment defaults only; guild settings take precedence.

## Discord Developer Portal intents

Mihulish requests only these four standard intents: `Guilds`, `GuildModeration`, `GuildMessages`, and `DirectMessages`. None is privileged, so nothing needs to be enabled in the Discord Developer Portal.

Use slash commands like `/help` in servers. DM modmail can still read direct messages. Member join, leave, and timeout-change logging has been removed because Discord rejected login when the bot requested the privileged `GuildMembers` intent, and we do not want to enable it in the Developer Portal.

For the moderation features, invite Mihulish with the Discord permissions it needs, including `View Channel`, `Send Messages`, `Manage Roles` for role-based staff/mute features, `Kick Members`, `Ban Members`, and `Moderate Members` as applicable.

## Permissions

Discord permissions are declared on moderation commands and checked again at execution. Staff and manager access is guild-specific. `/settings` is administrator-only. `MUTE_ROLE_ID`, `SUPPORT_CATEGORY_ID`, and `MANAGER_ROLE_ID` remain optional deployment defaults for initial configuration; they are not shared guild configuration.

## Ticket policy

DM the bot to start modmail. It asks you to choose a type, then collects that type's questions one message at a time before creating a private channel for you and staff. The bot sends you the channel link; continue the conversation there. Type `cancel` while answering questions, or `new` in a DM to start another topic.

`/ticket create type:<type>` also opens a private modmail channel. Available types are Java, Bedrock, Report User, Report Bug, Partnership, Management, and Staff Apply. Managers can enable or disable new conversations per type with `/ticket availability type:<type> state:on|off` (all types start on). Staff can use `/ticket claim`, `/ticket transfer`, `/ticket close`, `/ticket reopen`, and `/ticket delete` inside a modmail channel. `/ticket ping state:on|off` controls inactivity pings for that channel; `/ticket ping hours:<number>` runs the stale conversation check. The original `/claim`, `/transfer`, `/close`, and `/panel` commands remain available.

Closing modmail saves an HTML transcript in the configured transcript channel and a full local JSON record at `data/modmail-transcripts/<channel-id>.json`. `data/modmail-transcripts/corpus.jsonl` combines those local records. The directory is excluded from Git. Automatic ticket learning is disabled. Server administrators can run `/tickets export` to receive private JSONL files containing every accessible transcript attachment in archive channel `1498689218640220252`; each line includes the original transcript text and source message ID. Deleted archive messages cannot be recovered.

`/rules` posts the rules overview with official links, a dropdown, and a View All Rules button. Selecting one rule returns its embed privately; View All opens a private five-page rule list with a page selector. TheySix Terms, Privacy, and Cookies appear in the embed footer. `/faq` shows the FAQ. `/wiki article` searches the current TheySix wiki domain and Minecraft Wiki.
