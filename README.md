# "Tanya × Ayush" — Girlfriend's Day Website

A premium, Apple-inspired, cinematic, dark-luxury interactive website built using **HTML5, CSS3, and Vanilla JavaScript (ES6 Modules)** with **GSAP + ScrollTrigger**, **Lenis Smooth Scroll**, and **Canvas Animations**.

---

## 1. Image Naming Convention

The website automatically scans and classifies images located in the `/images` directory using `/images/manifest.json` and client-side fallback measurement heuristics.

For optimal control over where specific photos appear:
- **Hero Image**: Name your main photo `hero.jpg` (or `hero.png`).
- **Photobooth Strip**: Name a tall portrait photo `photobooth-1.jpg` (or any file containing `booth` or `strip`).
- **Ending Image**: Name your romantic final photo `ending.jpg` (or `final.jpg`).
- **Gallery Polaroids**: Any remaining photos in `/images` will automatically be converted into interactive Polaroid cards in the masonry gallery.

> **Regenerating Manifest**: If you add new images to `/images`, run `node generate-manifest.js` (or refresh the browser to let the runtime client-side auto-measurer update `sessionStorage`).

---

## 2. Setting Your Relationship Start Date

Open `js/counter.js` and edit the `RELATIONSHIP_START_DATE` constant at the top of the file:

```javascript
export const RELATIONSHIP_START_DATE = '2026-06-21T00:00:00';
```

Format: `YYYY-MM-DDTHH:mm:ss` (e.g., `'2025-06-21T00:00:00'`).

---

## 3. Editing Love Letters

The 4 interactive envelope letters ("When you're sad", "When you miss me", "When you can't sleep", "When you need a smile") are configured in `js/gsap-animations.js`.

To update the message text, edit the `messages` object inside `js/gsap-animations.js`:

```javascript
const messages = {
    '1': {
        title: "When You're Sad... ❤️",
        text: `Your custom message here...`
    },
    '2': {
        title: "When You Miss Me... 💖",
        text: `Your custom message here...`
    },
    // ...
};
```

---

## 4. Music & Playlist Customization

The site automatically loads romantic tracks from the `/audio` directory and starts with **"I Like Me Better" by Lauv**.

Included playlist tracks:
1. `Lauv - I Like Me Better [Official Audio].mp3`
2. `Ed Sheeran - Perfect (Lyrics).mp3`
3. `A.R. Rahman, Arijit Singh - Enna Sona (Lyrics).mp3`
4. `Ik Kudi.mp3`

The Spotify-style mini player includes Previous/Next buttons and automatically advances to the next track when a song finishes. To edit or add songs, update the `PLAYLIST` array in `js/music-player.js`.

---

## 5. Privacy & Web Crawlers

This website includes `<meta name="robots" content="noindex, nofollow">` to ensure search engines do not index your personal memories.
