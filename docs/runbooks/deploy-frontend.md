# Runbook: Frontend deploy

**Primary target:** Firebase App Hosting (`rn01-af00b`, backend `harindrasah-web`, region `asia-southeast1`).

**Live default URL (after a successful rollout):**  
`https://harindrasah-web--rn01-af00b.asia-southeast1.hosted.app`

**Production URL:** `https://harindrasah.com.np` (Cloudflare DNS → App Hosting custom domain).

## App Hosting (Next.js SSR monorepo)

| Item | Location |
|---|---|
| App Hosting backend | Root `firebase.json` → `apphosting[0].rootDir: frontend` |
| Runtime + env | `frontend/apphosting.yaml` |
| Monorepo build | Root `package.json` script `apphosting:build` (do **not** set a custom `buildCommand` in yaml — that disables the Next.js adapter) |

Env secrets: App Hosting console overrides; git carries `NEXT_PUBLIC_*` only in `apphosting.yaml`.

The Firebase web API key is NOT in git: `apphosting.yaml` references Secret Manager
secret `FIREBASE_WEB_API_KEY`. One-time setup (project `rn01-af00b`):

```bash
# create/update the secret from the local (gitignored) value
gcloud secrets create FIREBASE_WEB_API_KEY --replication-policy=automatic --project=rn01-af00b
grep -o 'AIza[A-Za-z0-9_-]*' "../All gitignore secrets/frontend/firebase-web.env" | head -1 \
  | gcloud secrets versions add FIREBASE_WEB_API_KEY --data-file=- --project=rn01-af00b
# let the App Hosting backend read it
gcloud secrets add-iam-policy-binding FIREBASE_WEB_API_KEY --project=rn01-af00b \
  --member="serviceAccount:<app-hosting-backend-sa>" --role="roles/secretmanager.secretAccessor"
```

Rotating the key later: add a new secret version (the command above), then redeploy.

To copy secrets from a legacy Vercel pull (one-time migration):

```bash
cd frontend && vercel env pull .env.production.local --environment=production --yes
```

Do not commit `.env*`.

### Deploy path

1. **GitHub rollouts (required)** — full repo zip exceeds CLI upload limits (`EntityTooLarge`).
   - [App Hosting console](https://console.firebase.google.com/project/rn01-af00b/apphosting) → `harindrasah-web` → repo `ownerforai-byte/educational-platform-global`, app root **`frontend`**, live branch **`main`**. (Keep **`frontend`** — not repo root — so the Next.js buildpack finds `package.json`.)
   - Push to `main`, then optionally:
     ```bash
     npx firebase-tools@15.36.0 apphosting:rollouts:create harindrasah-web --git-branch main --project rn01-af00b
     ```
2. **CLI source upload** — only for small trees; unlikely with full `content/`.

### Auth (Firebase)

- Production `authDomain`: `auth.harindrasah.com.np`. Attach that subdomain to the Firebase Hosting site `rn01-af00b`, then apply Firebase's exact DNS records in Cloudflare as DNS-only (grey cloud).
- Before setting `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=auth.harindrasah.com.np`, verify both `https://auth.harindrasah.com.np/__/auth/handler` and `https://auth.harindrasah.com.np/__/auth/action` return Firebase's handler. Until then, use `rn01-af00b.firebaseapp.com`.
- Keep Firebase's native Hosting handler outside the Next.js proxy; its static nonce is incompatible with the app's random-nonce CSP.
- Deploy auth config after edits: `cd firebase && npx firebase-tools@latest deploy --only auth`
- Authorized domains and Google redirect URIs: `firebase/firebase.json`

### DNS cutover

App Hosting → Custom domains → `harindrasah.com.np` → apply records in Cloudflare (remove legacy Standard Hosting A/TXT for `199.36.158.100` / `hosting-site=`).

## Symptoms

Preview/production build fails; site 404/500 after rollout; OAuth blocked on new host.

## Checks

1. Rollout / Cloud Build logs — `npm ci --workspace=educational-platform-frontend`, then `next build`.
2. `runConfig.maxInstances` × `cpu` must fit regional Cloud Run CPU quota (currently `10` × `2` vCPU for `asia-southeast1`).
3. Smoke `/home` and `/login` on `hosted.app` then on apex after DNS.

## Fix

- Prefer fixing shims/paths over deleting feature modules.
- Do not force-push `main`.

## Verify

```bash
npm run build:frontend
```

Smoke `/home` and `/login` on the rollout URL and production domain.