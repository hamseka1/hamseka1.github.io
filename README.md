# HAMSKY — Personal Portfolio

A fully static personal portfolio for **Muhammad Ilham Mauridha** (HAMSKY), an Information Technology student at UIN Ar-Raniry Banda Aceh.

Built with HTML5, CSS3, and vanilla JavaScript. No framework, build step, or backend is required.

## Run locally

From this directory:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

A local server is recommended so relative assets, the manifest, and JavaScript behave the same way they will when deployed.

## Project structure

```text
.
├── index.html
├── css/
│   ├── styles.css
│   ├── sections.css
│   ├── sections-extra.css
│   ├── responsive.css
│   ├── refresh.css
│   └── effects.css
├── js/
│   ├── boot.js
│   ├── gallery-data.js
│   ├── main.js
│   └── effects.js
├── assets/
│   └── images/
│       ├── icon-192.png
│       ├── icon-512.png
│       ├── logo-hamsky.jpg
│       ├── og-cover.png
│       ├── og-cover.svg
│       ├── profile/
│       ├── projects/
│       └── achievements/
├── tests/
│   └── browser-check.html
├── .well-known/
│   └── security.txt
├── favicon.ico
├── favicon.svg
├── site.webmanifest
├── robots.txt
├── _headers
├── .htaccess
├── SECURITY.md
└── .nojekyll
```

`js/boot.js` switches the `no-js` class to `js` before the page renders. It is a separate file so the Content Security Policy can disallow inline scripts.

## Editing content

Most page content is in `index.html`:

- Hero and profile introduction
- About and identity details
- Skills and tools
- Project cards
- Esports achievements
- Education timeline
- Contact links
- Footer

Project detail modal content lives in the `projects` object inside `js/main.js`.

## Interactive effects (2026)

The interaction layer is separate and loads last, so the editorial design stays intact without it. `index.html` loads **`css/effects.css`** after `css/refresh.css` and **`js/effects.js`** after `js/main.js` (both cache-busted with `?v=20261225-effects`).

The ten effects in this layer are:

| # | Effect | Hook | Behavior |
|---|--------|------|----------|
| 1 | **Sticky header** | `#site-header` + `.is-scrolled` | The fixed glass header deepens its blur and shadow after 12 px of scroll, shrinks from 78 px to 66 px on desktop, and reveals a cyan hairline. Scroll state stays in `js/main.js`; the visuals live in `css/effects.css`. |
| 2 | **Magnetic button** | `data-magnetic` | Four CTAs — header "Let's talk", hero "View Projects", hero "Contact Me", and the About section's "Let's connect" — pull gently toward the mouse with `--magnet-x` / `--magnet-y` and release on pointer leave. |
| 3 | **Spotlight card** | `data-spotlight` | A soft cyan radial glow follows the pointer across the 4 skill cards and 6 project cards using `--mx` / `--my` and `.is-spotlight-active`. Hidden on touch screens. |
| 4 | **Tilt card (3D)** | `data-tilt` | The same 10 cards tilt up to ±5° in perspective toward the cursor and lift 4 px while hovered. |
| 5 | **Scroll reveal** | `data-reveal` | The `IntersectionObserver` in `js/main.js` adds `.is-visible` and removes `.is-reveal-pending` when an item enters the viewport. Optional `style="--reveal-delay: 120ms"` staggers items. |
| 6 | **Hover feedback** | CSS states | Lift, glow, arrow-shift, and press (`:active`) feedback on buttons, icon buttons, the brand mark, the mobile menu toggle, footer links, contact/skill icons, project numbers, and project links. Touch devices get press feedback on contact links. |
| 7 | **Dropdown menu** | `data-dropdown` | The desktop **More** menu holds Education, Contact, GitHub, and Instagram. Mouse hover opens it; the first click pins it open and a second click closes it. ArrowUp / ArrowDown / Home / End move through items, and Escape, Tab out, outside click, link activation, or a resize to mobile width closes it. `aria-expanded`, `aria-controls`, and `hidden` stay in sync. The mobile full-screen menu is unchanged. "More" gets `.has-active` while Education or Contact is the active section. |
| 8 | **Smooth scrolling** | Native CSS + `js/effects.js` | Native `scroll-behavior: smooth` plus an offset-aware click handler for in-page `#hash` links. It scrolls the target clear of the sticky header and writes the new hash to history; modified clicks, the skip link, and dialogs/forms are untouched. Falls back to instant scrolling under reduced motion. |
| 9 | **Custom cursor** | Fine pointers only | A cyan dot with a lagging ring grows over links and buttons, shows a larger ring with a "View" label over gallery photos, and steps aside (restoring the native caret/pointer) over form fields and open dialogs. It mounts only for `(hover: hover) and (pointer: fine)` and is removed if that changes. |
| 10 | **Back to top button** | `#back-to-top` | The footer button becomes a floating pill at the bottom-right once you scroll past `max(560 px, 70vh)` and hides again at the top. `js/main.js` handles the smooth return to the top; footer bottom padding reserves space so the pill never covers footer text. Invisible state is mirrored with `aria-hidden` and `tabindex="-1"`. |

### Accessibility, motion, and pointer guards

- **Reduced motion**: `prefers-reduced-motion: reduce` disables reveal transitions, magnetic pull, 3D tilt, custom cursor creation, and smooth scrolling (`behavior: "auto"` / `scroll-behavior: auto`). The dropdown opens and closes without its entrance animation.
- **Touch and hybrid devices**: tilt, magnetic pull, spotlight tracking, and the custom cursor react only to `pointerType === "mouse"`; the CSS spotlight is hidden under `(hover: none), (pointer: coarse)`; the custom cursor checks the fine-pointer media query live.
- **Keyboard and screen readers**: the dropdown is a disclosure pattern with a real button, not a hover-only menu. Decorative layers (custom cursor, spotlight, tilt, magnetic pull) never replace or hide content.
- **CSP**: no inline scripts or inline event handlers are used. All behavior is in `js/effects.js` (and existing `js/main.js`); all styling is in `css/effects.css`.

### Tuning or disabling

- Timing, colors, blur, header height, tilt shadow, and back-to-top offset are in `css/effects.css`.
- Limits and thresholds — magnetic clamp, `maxTilt = 5`, 160 ms hover-close delay, and the back-to-top threshold — are in `js/effects.js`. The 12 px header threshold, reveal observer, and back-to-top click are in `js/main.js`.
- To remove the layer, delete the two `effects` lines from `index.html`. Core scroll state, reveal, mobile menu, and back-to-top click remain in `js/main.js`, while the dropdown markup becomes a plain "More" button without its menu.
- When changing these files, bump the `?v=` query strings on the `effects.css` / `effects.js` (and `main.js`) tags so returning visitors get the new version.

### Effect ideas for future websites

Not installed here — these are good next steps for other projects, chosen for impact against effort and accessibility risk:

| Effect | Best for | Notes |
|--------|----------|-------|
| Scroll-driven section progress + active headings | Portfolios, long case studies | A slim progress bar already exists; adding section-aware highlights and heading reveals helps orientation. |
| Sticky stacking case-study panels | Portfolio project stories | Each panel pins briefly while the next slides over it; provide a linear fallback for short viewports and reduced motion. |
| Accordion / FAQ with animated height | Service pages, pricing, FAQ | Use native `<details>` or a button with `aria-expanded`; animate grid rows rather than fixed heights. |
| Animated counters and stat reveals | Landing pages, resumes, dashboards | Count only once on entry and render the final number immediately under reduced motion. |
| Tabs / segmented feature switcher | Product and SaaS pages | Keyboard arrow-key support is essential; keep all panels in the DOM and toggle hidden state. |
| Command palette (`Ctrl/⌘ + K`) | Documentation, portfolios, apps | Great for power users; pair with a visible search button so it is discoverable. |
| Tilt-free parallax layers / scroll-scrubbed media | Hero storytelling | Use CSS scroll-driven animations where supported, keep movement subtle, and never let parallax hide content. |
| View Transitions for page/theme changes | Multi-page sites, dark/light toggle | Progressive enhancement only; test without support before relying on it. |
| Blur-up / lazy image loading | Photo-heavy galleries | `loading="lazy"`, `decoding="async"`, and explicit dimensions prevent layout shift; keep the first screen eager. |
| Toast notifications + form status motion | Contact flows, dashboards | Reuse the existing form status pattern; announce changes with `aria-live` and respect reduced motion. |
| Interactive timeline highlight | Education and career sections | Highlight the active entry as it reaches the reading line; keep the list fully readable without JavaScript. |
| Interactive before/after slider | Design and photo comparisons | Pointer drag, keyboard arrows, and visible labels make it usable beyond mouse hover. |

Avoid stacking several heavy pointer effects on the same element, and always ship a touch, keyboard, and reduced-motion path before adding a new one.

## Profile photo

The profile photo is stored at:

```text
assets/images/profile/profile.jpg
```

The current markup expects this exact path:

```html
<img src="assets/images/profile/profile.jpg" alt="Muhammad Ilham Mauridha — HAMSKY" width="1122" height="1402">
```

The image is displayed inside a square frame using `object-fit: cover`. A portrait-oriented photo works best.

To replace it:

1. Export an optimized `.jpg`, `.png`, or `.webp` image, ideally around `1200 × 1500`.
2. Replace `assets/images/profile/profile.jpg`.
3. If the filename or extension changes, update the `src`, `width`, and `height` in `index.html`.
4. Update the `alt` text if needed.

The header and footer logo is `assets/images/logo-hamsky.jpg`, displayed at `44 × 44` px with a rounded frame. Replace that file to change the mark.

The original abstract placeholder is still available at `assets/images/profile/profile-placeholder.svg` but is no longer used.

## Adding esports photos

The galleries are enhanced from `js/gallery-data.js`. Matching photo links in `index.html` keep all
photos visible and directly accessible when JavaScript is unavailable or a script fails to load.

Each item has this shape:

```js
{
  src: "assets/images/achievements/mobile-legends/img_0930-web.jpg",
  full: "assets/images/achievements/mobile-legends/img_0930-full.jpg",
  alt: "Mobile Legends championship photo 1",
  caption: "Mobile Legends — photo 01",
  width: 1600,
  height: 1600
}
```

The `src` (`-web.jpg`) is the fast grid thumbnail. The `full` (`-full.jpg`) is the full-resolution copy
used by the lightbox and the photo link, so downloads and screenshots keep the original detail. The
`width` and `height` values are the real dimensions of the `-web.jpg` file; they let the browser reserve
the correct space and display each photo at its natural aspect ratio.

Steps:

1. Put the original photo in the matching folder:
   - `assets/images/achievements/mobile-legends/`
   - `assets/images/achievements/pubg-mobile/`
2. Generate two JPEG copies from the original and keep the original file:
   - `<name>-web.jpg` — grid thumbnail, maximum edge 1600 px, JPEG quality 86.
   - `<name>-full.jpg` — full-resolution copy at the original pixel dimensions (no downscaling),
     JPEG quality 92. For HEIC sources decode to JPEG first; for DNG sources use the embedded preview.
3. Add an entry to the matching array in `js/gallery-data.js` with the correct `src`, `full`, `alt`,
   `caption`, `width`, and `height` (the `-web.jpg` dimensions).
4. Add the matching `.gallery-item` photo link to that gallery in `index.html`: the `href` points to
   the `-full.jpg` file, while the `<img>` keeps the `-web.jpg` thumbnail with the same alt text,
   caption, width, and height so the HTML fallback stays in sync.

The gallery uses a responsive masonry layout, so portrait, landscape, and square photos keep their natural ratios. It shows three columns above 1080 px, two columns from 541 to 1080 px, and one column at 520 px and below. Do not add invented tournament names, dates, or outcomes.

## Contact form

The form sends messages to **ilhammauridhaa@gmail.com** through **FormSubmit**, a static-site form
relay:

```text
https://formsubmit.co/ajax/ilhammauridhaa@gmail.com
```

`js/main.js` validates the fields, then sends them with `fetch`. On success the visitor sees a
"Message sent" confirmation. If the request fails, a `mailto:` draft link is shown as a fallback.

### One-time activation

FormSubmit requires the inbox owner to confirm the address before messages are delivered:

1. Open the deployed site and submit one test message.
2. Check **ilhammauridhaa@gmail.com** (including spam) for an email from FormSubmit.
3. Click the activation link in that email.
4. Submit another test message to confirm delivery.

Until the activation link is clicked, messages are **not** delivered. To use a different form
service later, change `FORM_ENDPOINT` at the top of `js/main.js` and update `connect-src` /
`form-action` in the CSP (`index.html`, `_headers`, `.htaccess`).

The form also has a hidden `_honey` honeypot field and an `action` fallback for visitors without
JavaScript. FormSubmit receives the message; this site does not store it.

## Testing

With the local server running, open:

```text
http://localhost:8000/tests/browser-check.html
```

The page loads the portfolio at desktop, tablet, and mobile widths and checks:

- Required sections and metadata
- Gallery rendering and all achievement photos
- Desktop/mobile navigation
- Horizontal overflow at `1440`, `1024`, `981`, `768`, `390`, and `320` pixels
- Lightbox and project modal behavior
- Form validation, field limits, email delivery, and `mailto:` fallback
- Social and email links
- Image alt attributes and `© HAMSKY` watermarks
- Right-click/drag protection on gallery images
- Gallery photo touch-color hold, cancel, and release timing
- Security meta tags, external boot script, `noopener` links, and security files
- Interactive effects: magnetic buttons, spotlight and tilt cards, scroll reveal, sticky header state, dropdown hover/click/keyboard behavior, offset smooth scrolling, custom cursor states, and back-to-top visibility and return

The suite currently runs 144 assertions. The responsive layout has also been audited at 29 widths from 320 to 1920 px with no horizontal overflow.

For a headless run from this environment:

```bash
"/mnt/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new \
  --disable-gpu \
  --no-first-run \
  --window-size=1600,1200 \
  --user-data-dir="C:\temp\chrome-hamsky-tests" \
  --virtual-time-budget=25000 \
  --dump-dom \
  "http://127.0.0.1:8000/tests/browser-check.html" \
  > /tmp/hamsky-tests-dom.html
```

## Deployment

The site can be hosted on any static host, including GitHub Pages, Netlify, Cloudflare Pages, or a standard web server.

For GitHub Pages:

1. Push the contents of this directory to the repository.
2. Enable Pages for the branch/root.
3. Keep `.nojekyll` so files and folders starting with underscores are served correctly.

Before publishing, update the Open Graph and Twitter image URLs in `index.html` to absolute URLs for the final domain. Social platforms generally require absolute image URLs for previews.

## Security

This is a fully static site with no backend, database, login, or cookies of its own. Visitors cannot change the files on the server; changing the live site requires access to the hosting account or the source repository. Browser developer tools can only alter a visitor's own local view.

Included protections:

- Content Security Policy in `index.html` (meta), `_headers`, and `.htaccess`
- `X-Frame-Options: DENY` and `frame-ancestors 'none'` against clickjacking
- `X-Content-Type-Options: nosniff`
- Referrer, Permissions, and Cross-Origin-Opener policies
- HTTPS redirect and HSTS
- Directory listing disabled and dotfiles denied
- `rel="noopener noreferrer"` on external links
- `maxlength` limits and `encodeURIComponent` on contact input

Host support:

- **Netlify / Cloudflare Pages** read `_headers`.
- **Apache / LiteSpeed** read `.htaccess`.
- **GitHub Pages** ignores both files. The CSP meta tag still applies, but response headers require a proxy such as Cloudflare.

See `SECURITY.md` for the full model and deployment checklist. To report an issue, email **ilhammauridhaa@gmail.com**; details are also in `.well-known/security.txt`.

## Design system

The site uses an editorial tech-noir direction: hairline section rules, sharp 20 px surfaces, and the Sora display face paired with Inter and JetBrains Mono.

- `css/refresh.css` is the 2026 refresh layer. It loads after `css/responsive.css` and only overrides typography, surfaces, spacing, and states — it never changes layout structure or content.
- `css/effects.css` + `js/effects.js` are the 2026 interaction layer, loaded last in `index.html`. They only add the optional effects documented above; `404.html` does not load them.
- Design tokens (colors, radii, fonts, container width) live in `:root` at the top of `css/styles.css`; the refresh layer overrides the display font and radii.
- To revert the visual layer: delete the `css/refresh.css` link from `index.html` and `404.html` (or delete the file), then restore the `Space+Grotesk` family in the Google Fonts link. The pre-refresh backup files have been removed.

## Notes

- HAMSKY is an online identity, not a legal name.
- Mudimesra.com is presented as an independent analysis only. The site does not claim that Muhammad Ilham Mauridha developed or owns it.
- Skill cards describe areas currently being learned, not professional proficiency percentages.
- Achievement photos carry a visible `© HAMSKY` mark in the gallery and lightbox, and
  right-click/drag saving is disabled. This deters casual reuse only — screenshots are handled
  by the operating system and cannot be blocked, detected, or traced to an Instagram username by
  a website.
- Achievement galleries use real event photos. Project card images are abstract SVG illustrations, not AI-generated faces or fake achievement photos.
