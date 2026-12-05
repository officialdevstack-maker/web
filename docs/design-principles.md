# Spur Music: Design Principles

These principles settle design arguments. When two options both look fine, pick the one that follows these.

## Where we borrow from

| Product | What we take | What we leave |
|---|---|---|
| YouTube Music | Fast queue handling, play-from-anywhere | Video-first clutter |
| Spotify | Shelves, a persistent player bar, clear library | Dense, busy home pages |
| Apple Music | Cover art as the hero, calm typography, spacious layouts | Heavy chrome, hard-to-find controls |
| Kuda | Warm, friendly tone, bold brand colour, plain language | Banking-style forms and flows |
| Boomplay | Local catalogue and genres up front (Afrobeats, Highlife, Gospel) | Ad-heavy screens |

## The principles

### 1. Music is always one tap away

A listener should reach sound within three taps of opening the site, and nothing may interrupt it once playing. The player bar is fixed and never hides. Navigating, searching or opening a menu never stops playback.

*In practice:* cards play on tap, play buttons are visible on touch screens, and page changes keep the queue and position.

### 2. Cover art leads

Album and track covers are the most expressive thing on the screen. The interface around them stays quiet: flat surfaces, few borders, one accent colour. A track without art still gets a generated cover, so no shelf ever looks broken.

### 3. One accent, one meaning

Gold means "this is playing" or "this is the main action". It is never used as decoration. If everything is gold, nothing is.

### 4. Familiar first, distinctive second

Listeners already know how music apps work. Keep transport controls, queue, likes and library where people expect them. Spend our personality on colour, tone of voice and local content, not on moving the play button.

### 5. Built for Nigerian networks and phones

- Most sessions happen on mobile, often on slow or unstable connections.
- Show skeletons instead of blank screens, and keep the current song playing if the connection drops.
- Keep pages light: lazy-load covers, small image sizes, no heavy animation.
- Design for small screens first, then expand.

### 6. Say it plainly

Write like a helpful friend: short, direct, sentence case. Buttons say what they do. Errors say what went wrong and how to fix it. No jokes in error states, no apologies for normal behaviour.

### 7. Empty means invitation

Every empty screen explains the space and offers one action. An empty library says how to save a song, not "Nothing here".

### 8. Admin is for speed and safety

The admin panel is a tool for repeated work. Optimise for fast entry (keyboard-friendly forms, sensible defaults), clear status (draft or published), and safe deletes (confirmation that names what will be removed). It uses the same tokens as the player so it feels like one product, but it is denser and quieter.

### 9. Accessible by default

Keyboard control, visible focus, readable contrast, 44px touch targets, reduced-motion support. These are part of "done", not extras.

### 10. Motion explains, it does not perform

Animate only to show what changed: a menu opening, a track added, the equaliser on the playing row. No scroll-triggered reveals or decorative loops.

## Decision checks

Before shipping a screen, ask:

1. Can the listener start music from here in one or two taps?
2. Is there exactly one primary action?
3. Is the accent used only for playing or primary action?
4. Does every empty, loading and error state have a clear message?
5. Does it work on a 360px-wide phone on a slow connection?
6. Can it be used with the keyboard alone?

If any answer is no, fix it before adding anything new.

## What we avoid

- Autoplaying audio on page load.
- Pop-ups asking for sign-in before a listener can play a song.
- Dense rows of tiny text and controls.
- More than one primary button in a view.
- Dark patterns, such as hiding the close button on a prompt.
