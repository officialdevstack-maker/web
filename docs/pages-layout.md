# Spur Music: Pages and Layout

Version 0.1 · Wireframes are ASCII. Tokens and components come from `design-system.md`.

## 1. Site map

```
Listener
├── /                  Home
├── /search            Search
├── /library           Library (liked songs, playlists)
├── /playlist/:id      Playlist
├── /album/:id         Album
├── /artist/:id        Artist
├── /track/:id         Track
├── /now-playing       Full-screen player (mobile)
├── /signin            Sign in
└── /profile           Profile

Admin (admin role only)
├── /admin             Dashboard
├── /admin/tracks      Tracks list
├── /admin/tracks/new  Add track
├── /admin/tracks/:id  Edit track
├── /admin/artists     Artists
├── /admin/genres      Genres
└── /admin/users       Users
```

## 2. App shell

### 2.1 Desktop

```
┌──────────┬─────────────────────────────────────────┐
│ spur.    │  [ search ........................ ]  ◯ │
│ music    │─────────────────────────────────────────│
│          │                                         │
│ Home     │                                         │
│ Search   │            PAGE CONTENT                 │
│ Library  │          (scrolls on its own)           │
│ ──────   │                                         │
│ Admin    │                                         │
├──────────┴─────────────────────────────────────────┤
│ [cover] Title ♡   ⏮ ▶ ⏭   0:42 ━━━○───── 3:21  🔊━ │
└────────────────────────────────────────────────────┘
```

- Sidebar 220px (collapses to 72px icons on tablet).
- Player bar fixed at the bottom, 84px.
- Admin link shows for admin users only.

### 2.2 Mobile

```
┌────────────────────────┐
│ spur.music          ◯  │
│────────────────────────│
│                        │
│     PAGE CONTENT       │
│                        │
│────────────────────────│
│ [cover] Title    ▶  ⏭  │  mini player
│ ━━━━○──────────────────│
│  Home   Search  Library│  bottom tabs
└────────────────────────┘
```

- Mini player 72px above a 56px tab bar.
- Tapping the mini player opens `/now-playing`.

## 3. Listener pages

### 3.1 Home `/`

```
Good evening
Pick something and press play.

[ All ] [ Afrobeats ] [ Highlife ] [ R&B ] [ Gospel ]   ← genre chips

Trending now
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│cover│ │cover│ │cover│ │cover│ │cover│ │cover│
└─────┘ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘
Title   Title   Title   Title   Title   Title
Artist  Artist  Artist  Artist  Artist  Artist

Recently played        (signed-in only)
Afrobeats
Highlife
R&B
```

- Greeting changes by time of day: Good morning, Good afternoon, Good evening.
- Each shelf scrolls horizontally on mobile and wraps on desktop.
- Empty catalogue: "No songs yet. Check back soon."

### 3.2 Search `/search`

```
[ 🔍 What do you want to hear?            ✕ ]

Before typing:
  Recent searches
  Browse by genre  →  ┌────┐ ┌────┐ ┌────┐ ┌────┐

After typing:
  Songs
  ┌──┐ Title            Artist        Genre    3:21 ⋯
  ┌──┐ Title            Artist        Genre    2:58 ⋯
  Artists
  (◯) Artist name   (◯) Artist name
  Albums
  ┌─────┐ ┌─────┐
```

- No results: "No results for “{query}”. Try an artist or genre."

### 3.3 Library `/library`

```
Library
[ Liked songs ] [ Playlists ]            [ + New playlist ]

Liked songs  (24)
  ┌──┐ Title            Artist        Genre    3:21 ♥ ⋯
  ...
```

- Signed-out: "Sign in to see your library." with a Sign in button.
- Empty liked songs: "No liked songs yet. Tap the heart on a song to save it."
- Empty playlists: "No playlists yet. Create one to group songs."

### 3.4 Playlist `/playlist/:id`

```
┌────────┐  Playlist
│ cover  │  Road trip
│ 160px  │  12 songs · 45 min
└────────┘  [ ▶ Play ]  [ Shuffle ]  [ ⋯ ]

#  Title / Artist          Album         Added      Time
1  ...
```

- Header cover is a 2 by 2 collage of the first four song covers.
- Rename and delete are in the `⋯` menu.

### 3.5 Album `/album/:id`

```
┌────────┐  Album
│ cover  │  Album title
│ 200px  │  Artist · 2026 · 10 songs
└────────┘  [ ▶ Play ]  [ ♡ ]  [ ⋯ ]

1  Track title                          3:21
2  Track title                          2:58
```

### 3.6 Artist `/artist/:id`

```
┌──────────────────────────────────────────┐
│  banner image (artist photo, dark scrim) │
│  Artist name                             │
│  [ ▶ Play ]                              │
└──────────────────────────────────────────┘
Popular
1  Track title            plays        3:21
Albums
┌─────┐ ┌─────┐ ┌─────┐
About
Bio text, up to 70 characters per line.
```

### 3.7 Track `/track/:id`

Cover, title, artist, album, genre, release date, play and like buttons, and "More from this artist" shelf.

### 3.8 Now Playing `/now-playing` (mobile)

```
 ⌄                          ⋯
┌────────────────────────┐
│                        │
│         cover          │
│        (square)        │
│                        │
└────────────────────────┘
Title                      ♡
Artist
━━━━━○──────────────────
0:42                  3:21
  🔀    ⏮    ▶    ⏭    🔁
  Queue                 🔊
```

### 3.9 Sign in `/signin`

Centred panel: logo, one line ("Sign in to save songs and playlists"), a "Continue with Spur" button, and a "Keep listening as guest" link.

### 3.10 Profile `/profile`

Name, email, sign-out button. Later: listening history and settings.

### 3.11 Queue panel

Slides in from the right on desktop and up from the bottom on mobile.

```
Queue                          ✕
Now playing
  ┌──┐ Title / Artist          ≡
Next up
  ┌──┐ Title / Artist     ✕    ≡
  ┌──┐ Title / Artist     ✕    ≡
[ Clear queue ]
```

## 4. Admin pages

### 4.1 Admin shell

```
┌──────────┬─────────────────────────────────────────┐
│ spur.    │  Page title                [ Primary ]  │
│ admin    │─────────────────────────────────────────│
│          │                                         │
│ Dashboard│              CONTENT                    │
│ Tracks   │                                         │
│ Artists  │                                         │
│ Genres   │                                         │
│ Users    │                                         │
│ ──────   │                                         │
│ ← Player │                                         │
└──────────┴─────────────────────────────────────────┘
```

- No player bar in admin, except a small preview player on the track form.
- "Back to player" link at the bottom of the sidebar.

### 4.2 Dashboard `/admin`

```
Dashboard
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│Tracks  │ │Artists │ │Genres  │ │Plays 7d│
│  128   │ │   34   │ │    9   │ │ 5,420  │
└────────┘ └────────┘ └────────┘ └────────┘

Plays over the last 30 days            Top tracks
[ line chart ]                         1 Title   1,204
                                       2 Title     980
Recently added
Title   Artist   Status   Added
```

### 4.3 Tracks `/admin/tracks`

```
Tracks                                    [ Add track ]
[ search ... ]  [ Genre ▾ ]  [ Status ▾ ]

☐  Cover  Title      Artist     Genre      Status      Added     ⋯
☐  ┌──┐   Lagos..   Ayo...     Afrobeats  Published   Dec 01    ⋯
☐  ┌──┐   Slow..    Kemi...    R&B        Draft       Nov 28    ⋯

Showing 1 to 25 of 128             ‹ 1 2 3 4 5 ›
```

- Row menu: Edit, Preview, Publish or Unpublish, Delete.
- Selecting rows shows a bar: "3 selected: Publish, Unpublish, Delete".
- Delete dialog: "Delete “Lagos Lights”? Listeners will no longer be able to play it." Buttons: Cancel, Delete track.

### 4.4 Add or edit track `/admin/tracks/new`

```
Add track                         [ Save draft ] [ Publish ]

┌─────────────────────────────┐  ┌───────────────────────┐
│ Title        [___________]  │  │ Cover                 │
│ Artist       [___________▾] │  │ ┌───────────────────┐ │
│ Album        [___________▾] │  │ │  drop image here  │ │
│ Genre        [___________▾] │  │ └───────────────────┘ │
│ Release date [___________]  │  │ Audio                 │
│ Rights notes [___________]  │  │ ┌───────────────────┐ │
│                             │  │ │  drop audio here  │ │
│                             │  │ └───────────────────┘ │
│                             │  │ ▶ preview  0:00/3:21  │
└─────────────────────────────┘  └───────────────────────┘
```

- Two columns on desktop, one on mobile.
- Upload shows a progress bar and can be retried.
- Errors sit under the field: "That file is over 20 MB. Choose a smaller audio file."

### 4.5 Artists `/admin/artists`

Table: image, name, tracks count, created date, actions. "Add artist" opens a side panel with name, bio and image.

### 4.6 Genres `/admin/genres`

Simple list with inline rename, track counts, and an "Add genre" field at the top. A genre with tracks cannot be deleted. The message says: "Move or delete its 12 tracks first."

### 4.7 Users `/admin/users`

Table: name, email, role, joined, status, actions. Actions: Suspend or Restore. Suspending asks for confirmation.

## 5. Responsive behaviour

| Element | Mobile | Tablet | Desktop |
|---|---|---|---|
| Navigation | Bottom tabs | Icon sidebar | Full sidebar |
| Player | Mini bar, full-screen on tap | Full bar without volume | Full bar |
| Shelves | One scrolling row | 3 to 4 columns | 5 or more columns |
| Track rows | Cover, title, duration | Adds genre | Adds album and added date |
| Admin tables | Stacked cards | Table, fewer columns | Full table |
| Track form | One column | Two columns | Two columns |

## 6. States checklist

Every page must define these before build:

- **Loading:** skeletons shaped like the content.
- **Empty:** one sentence and one action.
- **Error:** what failed and a retry button.
- **Signed out:** what is blocked and a Sign in button.
- **Offline:** banner "You're offline. Music already loaded will keep playing."
