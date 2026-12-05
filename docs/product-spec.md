# Spur Music: Product Spec (Web Player and Admin)

Version 0.1 · Status: Draft for review

## 1. Summary

Spur Music is a streaming service for listeners in Nigeria and across Africa. This spec covers the first release: a web player for listeners and an admin panel for the Spur team. The Android APK follows later and will use the same API.

## 2. Problem and opportunity

- Global services under-serve local catalogue and local network conditions.
- Local services often feel cluttered or ad-heavy.
- Listeners want a fast, clean player that surfaces Afrobeats, Highlife, R&B, Gospel and Pop without effort.

## 3. Users

| User | Needs |
|---|---|
| Listener | Find and play songs quickly, save favourites, make playlists |
| Admin | Add and manage songs, artists and genres without engineering help |

## 4. Success measures

| Measure | Target for first release |
|---|---|
| Time from page load to first sound | Under 5 seconds for a returning listener |
| Playback start after tapping play | Under 2 seconds on a typical mobile connection |
| Listeners who play at least one song per visit | 70% |
| Admin time to publish a new track | Under 2 minutes |

## 5. Scope

### 5.1 In scope (v1)

- Home, Search, Library, Playlist, Album, Artist and Now Playing pages.
- Persistent player with queue, seek, volume, shuffle, repeat.
- Likes, playlists and play history for signed-in listeners.
- Admin: dashboard, tracks, artists, genres, users.
- Sign-in with Spur SSO.

### 5.2 Out of scope (v1)

- Payments, subscriptions, and ad serving.
- Offline downloads.
- Social features (follow, share to friends).
- Artist self-service uploads.
- Lyrics (planned for v1.1).

## 6. Listener requirements

Priority: **P0** must ship, **P1** should ship, **P2** later.

### 6.1 Browsing and discovery

| ID | Requirement | Priority |
|---|---|---|
| L1 | Home shows a Trending shelf and one shelf per genre | P0 |
| L2 | Each shelf item plays on tap and queues the rest of the shelf | P0 |
| L3 | Genre chips filter Home and Search | P1 |
| L4 | Recently played shelf for signed-in listeners | P1 |
| L5 | "Made for you" shelf based on likes and history | P2 |

### 6.2 Search

| ID | Requirement | Priority |
|---|---|---|
| S1 | One field searches title, artist and genre | P0 |
| S2 | Results update as the listener types (200ms pause) | P0 |
| S3 | Results grouped as Songs, Artists, Albums | P1 |
| S4 | Recent searches shown before typing | P2 |
| S5 | Empty results suggest an artist or genre to try | P0 |

### 6.3 Playback

| ID | Requirement | Priority |
|---|---|---|
| P1 | Play, pause, next, previous | P0 |
| P2 | Seek by dragging or with keyboard | P0 |
| P3 | Volume control and mute | P0 |
| P4 | Playback continues across page changes | P0 |
| P5 | Queue panel: view, reorder, remove, play next, add to end | P1 |
| P6 | Shuffle and repeat (off, all, one) | P1 |
| P7 | Resume the last song and position on return | P1 |
| P8 | Media Session support: lock-screen and hardware key controls | P1 |
| P9 | If the connection drops, keep buffered audio playing and show a notice | P1 |

### 6.4 Library

| ID | Requirement | Priority |
|---|---|---|
| B1 | Like and unlike a song from the player and from any list | P0 |
| B2 | Library shows Liked songs | P0 |
| B3 | Create, rename and delete playlists | P1 |
| B4 | Add a song to a playlist from the track menu | P1 |
| B5 | Reorder songs in a playlist | P2 |

### 6.5 Account

| ID | Requirement | Priority |
|---|---|---|
| A1 | Guests can browse, search and play without signing in | P0 |
| A2 | Likes, playlists and history require sign-in, with a short prompt at that moment | P0 |
| A3 | Sign in and out with Spur SSO | P0 |
| A4 | Profile page with name and sign out | P1 |

## 7. Admin requirements

| ID | Requirement | Priority |
|---|---|---|
| M1 | Admin routes require the admin role, checked on the server | P0 |
| M2 | Dashboard: total tracks, artists, genres, and plays in the last 7 days | P0 |
| M3 | Tracks list with search, filter by genre and status, and sort | P0 |
| M4 | Add a track: title, artist, genre, audio file, cover image, release date | P0 |
| M5 | Edit and delete a track (delete asks for confirmation naming the track) | P0 |
| M6 | Draft and Published status; only Published tracks appear to listeners | P0 |
| M7 | Create and edit artists (name, bio, image) | P0 |
| M8 | Manage genres | P1 |
| M9 | Users list; suspend and restore | P1 |
| M10 | Bulk actions: publish, unpublish, delete selected | P2 |
| M11 | Top tracks and plays chart | P2 |

## 8. Key flows

### 8.1 Listener plays a song

1. Listener opens the site and sees Home.
2. Taps a card. The song starts, the queue fills with the rest of that shelf, and the player bar appears.
3. Listener moves to Search. Music keeps playing.

### 8.2 Listener saves a song

1. Taps the heart on the player bar.
2. If signed out, a short prompt asks them to sign in. After signing in, the song is saved and the heart fills.
3. A toast confirms: "Saved to Liked songs".

### 8.3 Admin publishes a track

1. Admin opens Tracks and chooses Add track.
2. Fills the form and uploads audio and cover. The file uploads directly to storage with a progress bar.
3. Saves as Draft, checks the preview, then chooses Publish.
4. A toast confirms: "Track published". The track now appears in the player.

## 9. Content rules

- Audio: MP3 or AAC, up to 20 MB, at least 128 kbps.
- Cover: JPG or PNG, square, at least 600 by 600px, up to 2 MB.
- Every published track needs a title, artist, genre, audio and release date.
- Only content Spur has the rights to publish may be uploaded. Rights information is recorded on the track.

## 10. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Largest content on Home visible in under 2.5 seconds on a mid-range phone over 4G |
| Streaming | HTTPS with range requests so seeking works |
| Reliability | Admin uploads can resume after a failed connection |
| Browsers | Latest two versions of Chrome, Safari, Firefox, Edge; Android Chrome; iOS Safari |
| Accessibility | Keyboard operable, visible focus, 4.5:1 contrast, screen-reader labels on all controls |
| Security | Server-side role checks, signed upload links, rate limits on search and plays |
| Privacy | Store only account details and listening data needed to run the service |
| Analytics | Record plays (track, time, signed-in or guest); no third-party ad trackers |

## 11. Release plan

| Phase | Scope |
|---|---|
| 1 | API (tracks, artists, genres); Home, Search, player bar; admin tracks and artists |
| 2 | Sign-in, likes, playlists, history; admin dashboard and users |
| 3 | Album and artist pages, queue panel, shuffle and repeat, Media Session |
| 4 | Android APK on the same API |
| 5 | Subscriptions, offline downloads, artist uploads, lyrics |

## 12. Risks

| Risk | Mitigation |
|---|---|
| Catalogue licensing delays launch | Start with artist-approved and original content; track rights per song |
| Slow mobile networks hurt playback | Compressed streaming bitrates, buffering, lightweight pages |
| Storage and bandwidth cost grows quickly | Cache through a CDN; monitor plays per track |
| Admin errors expose unfinished tracks | Draft and Published status, with a preview before publishing |

## 13. Open questions

- Which object storage and CDN will host audio?
- Is the catalogue licensed, artist-submitted, or both?
- Does Spur SSO cover listeners at launch, or is a separate account needed?
- Will the APK wrap the web app or be built natively?
- What is the payment plan for v2 (subscription, pay per song, or ad supported)?

## 14. Artist earnings (planned)

This feature is planned for a later release and is not a listener-facing selling point. Verified artists earn ₦1 per successful listen. Earnings may later be paid out through Spur wallet; payout funding and timing are still open questions.

### 14.1 Successful listens

A successful listen requires all of the following:

- The listener is signed in.
- At least 30 seconds of real playback have occurred; seeking does not count.
- The track is published.
- The artist is verified at the time of the listen.
- Fraud checks pass.

The server determines whether a listen qualifies; the client is never authoritative.

### 14.2 Initial fraud controls

- Count paid plays only for signed-in listeners.
- Allow at most 3 paid plays per listener per track per day.
- Enforce a daily paid-play cap per listener; the cap value remains to be set.
- Allow one active playback per account.
- Hold earnings as `pending` for a few days before making them `available`; the hold duration remains to be set.

### 14.3 Data model

- `artists`: add `verified`, `verified_at`, and `payouts_frozen`.
- `plays`: add `listened_sec`, `counted`, and `reject_reason`.
- `earnings`: `id`, `artist_id`, `track_id`, `play_id` (unique), `amount_kobo`, `rate_kobo`, `status` (`pending`, `available`, `voided`, or `paid`), `created_at`, and `available_at`.
- `wallet_transactions` (later): `id`, `owner_id`, `type`, `amount_kobo`, `ref`, and `created_at`.

Store amounts as integer kobo. The earning rate is an admin setting, and each earning records the rate used. Earning creation must be idempotent per play ID. Do not back-pay for listens before an artist's verification.

### 14.4 Administration and artist experience

Admins can verify or unverify artists, view an Earnings page with owed totals and pending/available/flagged earnings, configure the rate, freeze an artist's payouts, and void earnings. Artist-facing earnings summaries come later, followed by wallet and withdrawals.

### 14.5 Open items

- Confirm the payout funding source.
- Complete legal and tax review.
- Define artist terms, including how listens are counted, that earnings may be voided for fraud, and that the rate can change.
