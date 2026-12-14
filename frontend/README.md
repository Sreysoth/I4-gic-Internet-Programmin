# Clothes Shop POS frontend

## Run locally

Start the Laravel API first. See [the backend setup guide](../backend/README.md), then run the frontend:

```sh
npm install
npm run dev
```

By default the frontend connects to `http://127.0.0.1:8000/api`. To use another API URL, set `VITE_API_URL` before starting Vite, for example:

```sh
VITE_API_URL=http://127.0.0.1:8000/api npm run dev
```

The backend permits browser requests from local development hosts. Sign in with the seeded accounts documented in the backend guide. Authentication uses a Sanctum bearer token; logging out revokes the active token.

## Checks

```sh
npm run lint
npm run build
```
