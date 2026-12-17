---
name: whatsapp-agent
description: Install, run or change the WhatsApp job agent in whatsapp/ (live alerts from WhatsApp job groups). Use when the user asks to set up WhatsApp, choose which groups to listen to, change where alerts go, or check why alerts stopped.
---

# WhatsApp job agent

Code in `whatsapp/`. Personal files there are git-ignored: `.env`, `wa_auth_session/`,
`groups.local.json`, `jobs_inbox.jsonl`, `sent_links.json`. Never commit them.

## First install
1. Check `node -v` is 20+. Run `npm install` in `whatsapp/`.
2. `npm run setup` needs the user's phone and keyboard (QR scan, then picking groups).
   Do not run it yourself: ask the user to run it in a terminal tab (`cd whatsapp && npm run setup`).
   It creates `.env`, links WhatsApp and saves the groups. Job groups are pre-selected; Enter accepts.
3. Start: `npm start`, or in the background `pm2 start agent.js --name wa-jobs` from `whatsapp/`.
   Ask before installing pm2 globally or running `pm2 startup`.

## Defaults (no keys needed)
- Alerts go to the user's own WhatsApp chat. `ALERT_MODE` in `.env`: `whatsapp` | `telegram` | `none`.
- No `GEMINI_API_KEY` means keyword filtering; with a key, Gemini filters and reads job images.
- Every post is also written to `whatsapp/jobs_inbox.jsonl`; `python job_agent.py import --all` picks it up
  (the find-jobs skill does this).

## Troubleshooting
- Logs: `pm2 logs wa-jobs` (or `~/.pm2/logs/wa-jobs-*.log`). The first log line shows groups, alert mode and filter.
- "logged out": delete `whatsapp/wa_auth_session/` and have the user run `npm run setup` again.
- Changing groups: stop the agent, the user runs `npm run setup`, start it again.
- Code changes take effect only after a restart (`pm2 restart wa-jobs`).
