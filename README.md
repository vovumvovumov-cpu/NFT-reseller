# NFT Reseller

Responsive Telegram-gift trading simulator built with React, TypeScript and Vite, with a small Node.js persistence API.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Vite serves the UI and proxies `/api` requests to the Node API on port 3001. The API creates `data/state.json` on first run and persists the demo balance, inventory, favourites, preferences and trade history there.

Create a production frontend build with `npm run build`. Run the API with `npm start`.

## API

- `GET /api/health` — health check
- `GET /api/state` — load saved simulator state
- `PUT /api/state` — validate and persist simulator state

## Important limitations

This is still a **single-user demo simulator**. The server-side JSON file is persistent on a host with a persistent disk, but ephemeral hosting filesystems can reset it. The API currently has no authentication or multi-user isolation, so do not expose it publicly with real user data. Purchases and sales update simulated balances only; no wallet is connected and no real TON or Telegram gifts are transferred. A production marketplace needs authenticated accounts, a database, server-authoritative transaction logic, wallet integration and Telegram/marketplace APIs.
