This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Spur Accounts setup

Copy `.env.example` to `.env.local`, set `APP_URL`, and add the Spur Accounts
client ID. Set `SPURS_CLIENT_SECRET` only when the registered client is
confidential. Generate `SPURS_SESSION_SECRET` with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Register `${APP_URL}/auth/callback` as the OIDC callback and
`${APP_URL}/signed-out` as the post-logout redirect. Request the
`openid profile email` scopes. Set
`SPUR_MUSIC_ADMIN_SUBJECTS` to a comma-separated allowlist of Accounts subject
IDs for `/admin`; leave it empty to deny all admin access.

Browsing and playback remain available to guests. Sign-in and sign-out are
handled by the server-side `@spurs/auth` Next.js integration.

## Database and media storage

Set `DATABASE_URL` to Neon's pooled connection string and
`DATABASE_URL_UNPOOLED` to the direct connection string. Run migrations and
seed the catalogue against a development Neon branch before starting the app:

```powershell
npm run db:migrate
npm run db:seed
```

Configure the Backblaze B2 endpoint, region, bucket, application key, and
`B2_PUBLIC_BASE_URL` in `.env.local`. The bucket must allow public reads for the
catalogue and `PUT` requests from `APP_URL` with the `Content-Type` header.
Uploads are signed by the server and sent directly from the browser to B2.
The server checks uploaded object size and file signatures when a track or
artist is saved, and deletes files that fail validation.

Set `PLAYS_SECRET` to a unique 32-byte base64url value, generated with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Plays are recorded only after at least 30 seconds of playback, verified against
server time, and deduplicated by playback session token.
