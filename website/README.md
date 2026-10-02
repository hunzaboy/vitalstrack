# VitalsTrack website

Minimal Next.js website for VitalsTrack. The Android call to action links to
the [Google Play listing](https://play.google.com/store/apps/details?id=com.hunzaboy.sugartrack&hl=en).
The site has no app backend or account system; it uses anonymous Vercel
Analytics for page views.

To change the Google Play destination, update `PLAY_STORE_URL` in
`app/page.tsx`.

## Local dev

```bash
cd website
npm install
npm run dev
```

Open http://localhost:3000.

## Deploying on Vercel

This site lives in a subfolder of the main VitalsTrack repo, not the repo
root. When creating the Vercel project:

1. New Project → Import the `VitalsTrack` git repo.
2. Under **Root Directory**, select `website`.
3. Framework preset: Next.js (auto-detected). Leave build/output settings
   default.
4. Deploy.

The root Expo app and this website are fully independent — this folder has
its own `package.json` and dependencies, so it never touches the Expo/React
Native setup at the repo root.
