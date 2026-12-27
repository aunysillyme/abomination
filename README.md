# Abomination

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/aunysillyme/abomination/badge)](https://scorecard.dev/viewer/?uri=github.com/aunysillyme/abomination)

An icebreaker that starts with an argument.

Everyone joins a room on their own phone and confesses twelve food crimes in
private. Then a bot reads the room out loud, names who stood alone, and the
whole group argues about it in a live chat. It ends by telling you the one
thing you actually agree on.

**Play:** https://aunysillyme.github.io/abomination/

## How it works

- `index.html` is the whole frontend. One self-contained file, no build step.
- `worker/` is a Cloudflare Worker plus one Durable Object. The DO *is* the
  room: it holds the roster, the sealed confessions, the message log, and the
  bot. Rooms are addressed by name, so `idFromName("ROT13")` is the entire
  room system.
- The bot is not a separate service. It lives inside the room, which is why it
  can say "@SAM stands alone" and be right: it reads the actual tally.
  Announcements and verdicts are scripted from that state and never drift.
  Conversation runs on Workers AI (`llama-3.1-8b-instruct-fast`) in the same
  Worker, fed the real votes as facts and told never to invent one. If the model
  is unavailable or throttled it falls back to the scripted lines, so the room
  never goes quiet.

## Endpoints

| Method | Path | Does |
|---|---|---|
| POST | `/r/:code/join` | join by name, returns your id and the deck |
| POST | `/r/:code/confess` | store your answers, privately |
| POST | `/r/:code/begin` | start the trial (needs 2 confessions) |
| POST | `/r/:code/advance` | next crime |
| POST | `/r/:code/say` | chat; `@judge` wakes the bot |
| POST | `/r/:code/score` | submit an arcade score |
| GET | `/r/:code/state?since=N` | roster, phase, current split, new messages |

Clients poll `state` every 1.4s. No WebSockets, deliberately.

## Design

Three of my own art specs, layered so the medium performs the arc:

- **Negative Space** is the ground: a pure void, form drawn only by luminous contour.
- **Schitzo** is the reckoning: the points of light open into eyes that follow your cursor.
- **Sketchy** is the verdict: the screen flips to bright paper, hand-scrawled.

Cold void, then being seen, then warm paper.

Built live in 30 minutes.

## Built for Camp AI

Made in a 30-minute live build window for **[Camp AI](https://campai.space)**, Season 2, Episode 2, theme "Icebreaker / Party Game".

Camp AI is run by Cortex Research Group: a theme drops, everyone builds against the clock, then everyone rates everyone. It is the reason this exists, and the 30 minutes is the point.

Shout out to Mansa for running it: [@NFTmansa](https://x.com/NFTmansa) on X, [NFTcolumn](https://github.com/NFTcolumn) on GitHub. The platform itself is open source under MIT: [cortexresearch/camp-ai-platform](https://github.com/cortexresearch/camp-ai-platform).

## Common questions

### How do you play Abomination?

Everyone joins a shared room on their own phone and privately submits their food crimes. An AI host reads the room out loud, calls out who stood alone, and everyone argues and votes in the live chat.

### Does Abomination require an app download or account?

No. It runs directly in mobile and desktop browsers at [aunysillyme.github.io/abomination](https://aunysillyme.github.io/abomination/) using a room link or code.

### How many players work best for this icebreaker game?

Abomination is designed for small to medium groups (friends, remote teams, or live streams) where everyone joins on their own screen simultaneously.

### What tech stack does Abomination use?

It is built as a zero-dependency single-file HTML/JS frontend hosted on GitHub Pages with a Cloudflare Worker coordinating real-time rooms and AI commentary.
