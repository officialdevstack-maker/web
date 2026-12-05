# Spur Music: Design System

Version 0.1 · Applies to the web player and the admin panel. The Android APK will reuse these tokens.

## 1. Foundations

### 1.1 Colour tokens

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#160B26` | Page background |
| `--surface` | `#21113A` | Sidebar, player bar, cards on hover, panels |
| `--surface-2` | `#2C1A4D` | Raised panels, menus, modals |
| `--line` | `#3A2561` | Borders and dividers |
| `--text` | `#F4EEFF` | Primary text |
| `--muted` | `#A596C4` | Secondary text, metadata |
| `--accent` | `#FFB020` | Play button, active track, primary actions |
| `--accent-ink` | `#2A1700` | Text on accent backgrounds |
| `--success` | `#5BD6A0` | Published, saved |
| `--warning` | `#FFC857` | Draft, needs attention |
| `--danger` | `#FF8A8A` | Delete, errors |
| `--focus` | `#FFB020` | Focus ring |

Rules:

- The accent is reserved for the thing the listener should act on or is currently hearing. Do not use it for decoration.
- Text on `--bg` and `--surface` must meet a 4.5:1 contrast ratio. `--muted` is allowed only for secondary information.
- Status is never shown by colour alone. Pair it with a label or icon.

### 1.2 Cover art colours

Tracks without cover art get a generated cover: a diagonal gradient from `hsl(h 70% 45%)` to `hsl(h+60 70% 30%)`, where `h` comes from the title. The first two letters of the title sit in the bottom-left corner.

### 1.3 Typography

| Role | Family | Fallback |
|---|---|---|
| Display and headings | Bricolage Grotesque | system-ui, sans-serif |
| Body and UI | DM Sans | system-ui, sans-serif |

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| Display | 40 / 44 | 800 | Hero headings on Home, artist and album pages |
| H1 | 30 / 36 | 800 | Page titles |
| H2 | 20 / 28 | 700 | Shelf and section titles |
| H3 | 16 / 24 | 700 | Card titles, table headers |
| Body | 15 / 22 | 400 | Default text |
| Small | 13 / 18 | 500 | Metadata, captions, labels |

Rules:

- Sentence case everywhere. No all-caps labels.
- Line length under 70 characters for body text.
- Track and artist names truncate with an ellipsis on one line. The full name is available on hover and in the track page.
- Use tabular numbers for durations and counts.

### 1.4 Spacing

Base unit is 4px. Allowed steps: 4, 8, 12, 16, 24, 32, 48, 64.

- Inside cards and rows: 8 to 12.
- Between shelves: 32.
- Page padding: 32 on desktop, 16 on mobile.

### 1.5 Radius

| Token | Value | Use |
|---|---|---|
| `--r-sm` | 8px | Inputs, small covers, chips |
| `--r-md` | 12px | Rows, buttons, menus |
| `--r-lg` | 16px | Cards, panels, modals |
| `--r-full` | 999px | Play button, avatars, pills |

Cover art uses `--r-sm` in lists and `--r-md` in shelves, so the art always looks more tightly rounded than its container.

### 1.6 Elevation

The interface is flat. Depth comes from surface colour, not shadows.

- Level 0: `--bg`.
- Level 1: `--surface` (sidebar, player bar).
- Level 2: `--surface-2` (menus, modals), plus a 1px `--line` border.
- Shadows are used only for menus and modals: `0 12px 32px rgba(0,0,0,.45)`.

### 1.7 Motion

- Duration: 120ms for hover and press, 200ms for panels and menus.
- Easing: `cubic-bezier(.2,.8,.2,1)`.
- Motion shows a result of an action (a menu opening, a song added). It is not used as decoration on page load.
- Respect `prefers-reduced-motion`: remove all transitions and the progress animation.

### 1.8 Iconography

- Outline icons, 24px grid, 2px stroke, rounded joins.
- Filled variants are used only for on-states: liked heart, playing, active nav item.
- Every icon-only button has an `aria-label`.

## 2. Components

### 2.1 Buttons

| Variant | Appearance | Use |
|---|---|---|
| Primary | `--accent` fill, `--accent-ink` text | One per view: Add track, Save, Publish |
| Secondary | `--surface-2` fill, `--text` | Cancel, Edit |
| Ghost | No fill, `--muted` text, `--text` on hover | Toolbar and inline actions |
| Danger | `--danger` text, red fill on confirm | Delete |
| Icon | 40px circle or square | Player controls, like, more |

States: hover lifts the fill one step, pressed scales to 0.97, disabled drops to 40% opacity and removes the pointer, loading replaces the label with a spinner and keeps the width.

Labels are verbs: "Add track", "Save playlist", "Publish". Never "Submit" or "OK".

### 2.2 Play button

- 48px circle on cards, 42px in the player bar, 56px on album and artist headers.
- `--accent` fill, dark glyph.
- On cards, it appears on hover and keyboard focus at the bottom-right of the cover. On touch screens it is always visible.

### 2.3 Track card (shelf)

Cover (square), title (H3, one line), artist (small, muted, one line). Whole card is one button that plays. A "more" button opens the track menu.

### 2.4 Track row (lists)

Grid: cover 44px, title and artist, genre, duration. The playing row shows the title in `--accent` with an animated equaliser in place of the number or cover overlay. Hover shows play and more buttons.

### 2.5 Player bar

Fixed to the bottom, 84px high on desktop and 72px on mobile.

- Left: cover, title, artist, like button.
- Centre: previous, play and pause, next, then seek bar with elapsed and total time. Shuffle and repeat sit either side of the transport.
- Right: queue button, volume.
- On mobile it collapses to cover, title, play and pause, and a thin progress line. Tapping it opens the full now-playing screen.

### 2.6 Seek and volume sliders

4px track, 14px thumb that appears on hover, `--accent` fill. Keyboard: arrow keys move by 5 seconds (seek) or 5% (volume).

### 2.7 Inputs

`--bg` fill, 1px `--line` border, `--r-sm` radius, 10px vertical padding. Label above the field in small text. Focus: 2px `--focus` outline with 2px offset. Errors: `--danger` border plus a message under the field that says what to fix.

### 2.8 Search field

Pill-shaped, magnifier on the left, clear button on the right once text is entered. Results update as the listener types, after a 200ms pause.

### 2.9 Chips

Pill buttons for genre filters. Selected chip uses `--accent` fill. Chips scroll horizontally on mobile.

### 2.10 Menus and modals

`--surface-2`, `--r-lg`, 1px border. Menus close on outside click and Escape. Modals trap focus and return focus to the trigger when closed.

### 2.11 Toasts

Bottom-centre above the player bar. One line, past tense, same word as the button that caused it: "Track published", "Added to Road trip". Auto-dismiss after 4 seconds. Errors stay until dismissed.

### 2.12 Tables (admin)

Sticky header, 48px rows, `--line` dividers, row hover with `--surface`. Sortable columns show an arrow. Row actions sit in the last column. On narrow screens the table becomes a stack of labelled rows.

### 2.13 Status pills

| Status | Colour | Label |
|---|---|---|
| Published | `--success` | Published |
| Draft | `--warning` | Draft |
| Suspended | `--danger` | Suspended |

### 2.14 Empty states

One sentence on what the space is for, one action. Example: "No liked songs yet. Tap the heart on a song to save it." Never apologise or use jokes.

### 2.15 Loading states

Skeleton blocks the same size as the content, in `--surface`. No full-page spinners. The player bar never shows a skeleton once something has played.

## 3. Layout

### 3.1 Breakpoints

| Name | Width | Layout |
|---|---|---|
| Mobile | under 760px | Bottom tab bar, single column, compact player |
| Tablet | 760 to 1100px | Collapsed icon sidebar, 3 to 4 card columns |
| Desktop | over 1100px | Full 220px sidebar, 5 or more card columns |

### 3.2 Grid

- Shelves use `repeat(auto-fill, minmax(150px, 1fr))` with a 16px gap.
- Content max width is 1400px on very large screens, centred.

### 3.3 Navigation

- Desktop: left sidebar with logo, Home, Search, Library, then Admin for admin users only.
- Mobile: bottom tab bar with Home, Search, Library. The player bar sits above it.

## 4. Accessibility

- All controls reachable by keyboard, with a visible focus ring.
- Space plays and pauses, `N` next, `P` previous, `L` like, arrow keys seek and change volume. Shortcuts are off while typing in a field.
- Minimum touch target 44 by 44px.
- The player announces track changes in an `aria-live="polite"` region.
- Images have alt text: the cover's alt is "Cover for {title} by {artist}".

## 5. Voice and writing

- Plain words and active voice: "Add to playlist", not "Playlist addition".
- Name things as the listener does: song, playlist, artist.
- Errors say what happened and how to fix it: "That file is over 20 MB. Choose a smaller audio file."
- Keep the same word for an action across buttons, toasts and menus.

## 6. Tokens as CSS

```css
:root {
  --bg: #160B26;
  --surface: #21113A;
  --surface-2: #2C1A4D;
  --line: #3A2561;
  --text: #F4EEFF;
  --muted: #A596C4;
  --accent: #FFB020;
  --accent-ink: #2A1700;
  --success: #5BD6A0;
  --warning: #FFC857;
  --danger: #FF8A8A;
  --r-sm: 8px;
  --r-md: 12px;
  --r-lg: 16px;
  --r-full: 999px;
  --font-display: "Bricolage Grotesque", system-ui, sans-serif;
  --font-body: "DM Sans", system-ui, sans-serif;
}
```
