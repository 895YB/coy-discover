# Coy Discover

A mobile-first swipe discovery experience for the Coy SDE Intern assignment.

## Features
- 30 seeded mock profiles
- Swipe right to like and left to pass using drag gestures or buttons
- Smooth swipe feedback and animations
- Swiped profiles are removed from the feed and are not shown again
- Mutual likes create a match screen and appear in Matches
- Non-mutual incoming likes are never exposed
- JSON-backed persistence
- Placeholder Home tab

## Stack
React, Vite, Node.js, Express, JSON file storage.

## Run locally
Requires Node.js 18+.

```bash
npm run install:all
npm run dev
```

Client: http://localhost:5173  
API: http://localhost:4000

## API
- `GET /feed`
- `POST /swipe` with `{ "profileId": "p01", "direction": "like" | "pass" }`
- `GET /matches`
- `GET /health`

## Deployment
Deploy the backend with the included `render.yaml` (root directory `server`). Deploy the frontend to Vercel with root directory `client` and set `VITE_API_URL` to the backend URL. For durable state on Render, attach a persistent disk and set `DATA_FILE` to a path on that disk.

The assignment demo uses one seeded logged-in user. Several profiles have pre-seeded incoming likes so mutual matches can be demonstrated.
