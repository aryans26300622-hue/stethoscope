# Stethoscope

![Tests](https://github.com/aryans26300622-hue/stethoscope/actions/workflows/test.yml/badge.svg)

Check and compare the health of public GitHub repositories. Built for mentors and recruiters who need to look through many repos.

It grew out of my Repo Health Panel Chrome extension, which won the Utsav-e-Diwali hackathon.

![Desktop app](docs/app.png)

## Features

- Scan many repos at once and rank them
- See why each repo got its score
- Track score changes between scans
- Export the ranking as a PDF
- Chrome extension with an "Open in Stethoscope" link

![Extension panel](docs/extension.png)

## Setup

You need [Node.js](https://nodejs.org) 24 and Git. Tested on Windows.

```bash
git clone https://github.com/aryans26300622-hue/stethoscope.git
cd stethoscope/apps/desktop
npm install
npm start
```

**Extension:** open `chrome://extensions`, turn on Developer mode, click **Load unpacked** and choose `apps/extension`. Run the app once first so the link works.

## Scoring

| Check | Points |
|---|---|
| No sensitive files committed | 30 |
| README exists | 20 |
| No junk files committed | 15 |
| Active in the last 90 days | 15 |
| .gitignore exists | 10 |
| LICENSE exists | 5 |
| Live demo / website link | 5 |

A repo with sensitive files cannot score above 50. The score measures **repository health, not a person's skill**.

## Development

```bash
node --test packages/core/*.test.js
node scripts/sync-core.js   # after changing checks.js
```