# Fluxcord

A set-and-forget Discord ⇄ Fluxer bridge. Fork of [Fluxcord-Bot](https://github.com/Fluxcord-Bot).

## Layout

```
fluxcord/
├── core/     # Main bot: Discord <-> Fluxer message bridge + WS runner server (:8765)
├── voice/    # Voice runner: connects to core's WS, spawns per-channel voice bridges
├── docker-compose.yml   # Orchestrates both (core always, voice via --profile voice)
├── config.example.js   # (in core/) copy to core/config.js and fill in
└── .env.example        # RUNNER_SECRET / CORE_WS_URL / RUNNER_REGION
```

## Quick start

```bash
# 1. Configure the core bot
cp core/config.example.js core/config.js
#   edit core/config.js — set DiscordBotToken, DiscordClientId, FluxerBotToken, etc.

# 2. Generate a runner secret (any long random string)
RUNNER_SECRET="$(openssl rand -hex 32)"

# 3. Local dev env
cp .env.example .env
#   set RUNNER_SECRET in .env (and RUNNER_REGION if needed)

# 4a. Core only
docker compose up --build

# 4b. Core + voice bridge runner (voice connects to core:8765;
#     requires VoiceBridgingEnabled: true in core/config.js)
docker compose up --build
```

Voice bridging is alpha and disabled by default — set `VoiceBridgingEnabled: true` in
`core/config.js` and run the voice service with `--profile voice`.

## Notes

- The core bot listens on port `8765` for voice runners; voice connects via `CORE_WS_URL`.
- `RunnerSecret` in `core/config.js` and `RUNNER_SECRET` in `.env` must match.
- Data (SQLite DB) lives in `./data`.
