# Publishing

PHP renders the HTML and reads the mark and icons from disk. Keep public/index.php, public/mark.svg and public/icons in the origin build. SQLite holds parcel and scan records in the records volume.

## Origin

Run from the repository root on a Docker host with a Coolify proxy and the external coolify network. Supply HOST_NAME and a unique, random ORIGIN_KEY in an untracked .env file with owner-only permissions. Keep the key server-side. The gateway rejects direct requests without this key.

```sh
docker compose --project-directory . -f hosting/compose.yaml build
docker compose --project-directory . -f hosting/compose.yaml up -d
```

Verify that the origin has a valid certificate and responds with HTTP 403 to a direct, unauthenticated request. Preserve the records volume across upgrades.

## Vercel

Create a clean staging folder. Copy hosting/vercel.json to its root and hosting/gateway.mjs to api/gateway.mjs. For the static files, copy the public directory excluding index.php into public/. Configure ORIGIN_URL as the HTTPS root of the origin and ORIGIN_KEY as the matching encrypted server variable in the project. Deploy only this staging folder. Keep databases, logs, credentials and review output outside the deployment.
