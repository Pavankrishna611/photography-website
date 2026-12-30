# Justin Dev Photography — Creative Direction & Technical Research

**Stage:** STEP 1 — research and planning only. No code has been written.
**Date:** 28 December 2026
**Brand:** Justin Dev Photography · Rajamahendravaram (Rajahmundry), Andhra Pradesh
**Service area:** Andhra Pradesh and Telangana

---

## 0. Before we start: what I checked

**Project environment**

| Item | Finding |
|---|---|
| Project folder | Empty, except `.freebuff/`. No `package.json`, no framework, no existing code. |
| Runtime | Node.js v22.23.4, npm 12.2.1, Bun 1.4.2, Git 2.56 |
| Meaning | We can choose any stack. Nothing needs to be kept or migrated. |

**Library versions (checked on npm and official docs, December 2026)**

| Library | Version | Notes |
|---|---|---|
| React | 19.3.x | Current stable line |
| Vite | 7.x | Current stable, works with Node 22 |
| three.js | 0.188.0 | WebGL and WebGPU renderers |
| @react-three/fiber | 9.8.2 | The React 19 line. v10 is still beta (WebGPU) — we will not use it. |
| @react-three/drei | 10.7.9 | Helpers for R3F (environment, reflections, image planes, loaders) |
| GSAP | 3.15.1 | 100% free, including ScrollTrigger, ScrollSmoother, SplitText, Flip — commercial use included |
| @react-three/postprocessing | current | Optional, used lightly |

Sources: npm package pages, r3f.docs.pmnd.rs, gsap.com/pricing and gsap.com/blog/3-13.

**About the reference video**

The brief mentions a reference video, but no video or link reached me. This document is based on the written brief only. Send the reference and I will compare it with this direction before we build.

---

## 1. Brand identity and positioning

### Who Justin Dev Photography is

A wedding photography and cinematography brand from Rajamahendravaram, serving couples across Andhra Pradesh and Telangana. It covers the full wedding journey — from the first pre-wedding shoot to the reception — plus family celebrations.

### Positioning

**"A cinematic memory of your wedding day, made with the care of a film director."**

Justin Dev Photography is not a photo studio that delivers a folder of images. It is a storyteller that turns one wedding day into something a family will watch again after twenty years. The website must prove this in the first ten seconds: the visitor should feel the warmth, the ritual and the emotion of a Telugu wedding before reading a single service description.

### What the brand should feel like

- **Warm, sacred, personal** — like a wedding at golden hour on the banks of the Godavari.
- **Cinematic, not flashy** — film-like light and colour, never neon, never glowing "tech" effects.
- **Rooted in place** — South Indian temple architecture, brass lamps, jasmine, marigold, mango leaves. Proudly Telugu.
- **Quietly premium** — confident, minimal text, generous space, no shouting.
- **Honest** — no invented numbers, awards, prices or reviews.

### Audience

1. **The couple (primary)** — 22–32, planning a wedding in Andhra Pradesh or Telangana, active on Instagram, books vendors from a phone. They ask: *"Does their work feel like us? Can I trust them with the most important day of my life? How do I contact them fast?"*
2. **The families (secondary)** — parents who value tradition, reputation and clear communication. They are often the ones who approve the budget.
3. **The wider market** — couples in Hyderabad, Vijayawada, Guntur, Visakhapatnam and beyond, who find the site through Instagram, word of mouth or search.

### Brand voice

Short, warm, human sentences. Words from the wedding world: *muhurtham* (the auspicious moment), *mantapam* (mandap), *deepam* (lamp), *kalyanam* (wedding). English as the main language. One or two Telugu words as accents — never as decoration that people cannot read.

Example lines:
- *"Every wedding has a moment that stops time. We exist to keep it."*
- *"From the first lamp to the last blessing."*
- *"Your day. Kept like a film."*

### The central idea: **Muhurtham — The Golden Hour**

The site is one evening at a wedding. The visitor arrives at the moment the lamps are lit. They move through a mandap over still water, and, step by step, the wedding world turns into a gallery of photographs. The camera is the visitor's eyes. Scrolling is time passing.

The name *Muhurtham* carries both meanings at once: the sacred wedding moment, and the golden hour of light that a photographer chases. This single word connects the ritual and the craft.

> **Working positioning line:** *Justin Dev Photography — Wedding films and photographs, made like memories.*

---

## 2. Website visual identity

### Colour palette — "Marigold and Antique Gold on Deep Teak"

| Role | Colour | Hex (guide) | Use |
|---|---|---|---|
| Night base | Deep teak black | `#120D0A` | Gallery background, films section, footer |
| Ritual dark | Oxblood maroon | `#3E1418` | Mandap fabric, accents, buttons |
| Metal | Antique gold | `#C49A54` | Line work, small labels, hover, dividers |
| Light metal | Pale brass | `#E6C98F` | Highlights on gold, fine borders |
| Light | Flame amber | `#F0A24A` | Lamps, warm light, key highlights |
| Warm neutral | Sandalwood ivory | `#F3EADB` | Main text on dark, about section background |
| Life | Marigold | `#D9822B` | Garlands, small accents |
| Natural | Jasmine white | `#FBF7F0` | Pure highlights, cards |
| Paper | Old paper | `#E9DFCC` | About section, form background |
| Text dark | Espresso ink | `#231A14` | Text on light sections |

**Why this palette:** it comes from the actual objects in the scene — brass, marigold, jasmine, teak, vermilion silk. It is warm and emotional, and it is the opposite of generic blue "AI startup" styling. There is no blue anywhere except very dark, desaturated shadow tones in video.

**Rule:** the site is mostly dark and warm. Two sections (About, and the enquiry section) switch to ivory paper for rest and readability. This alternation gives the eye a place to breathe and makes the booking section feel calm and trustworthy.

### Typography

| Use | Font | Why |
|---|---|---|
| Display headlines | **Cormorant Garamond** (Light / Regular, with italics) | High-contrast, elegant, editorial. Italic feels like a handwritten wedding card. |
| Alternative display option | **Fraunces** | Warmer, more expressive if Cormorant feels too classical during design review. |
| Body and UI | **Manrope** or **Jost** | Clean geometric sans; readable at small sizes; pairs well with a serif |
| Small labels / eyebrows | Manrope, uppercase, wide letter spacing (0.18em) | Used for "PORTFOLIO", "SERVICES", coordinates, dates |
| Telugu accent | **Noto Serif Telugu** | Only for one or two words: ముహూర్తం, కళ్యాణం |

- **Self-host** all fonts through `@fontsource`. No requests to Google Fonts. This is faster and avoids third-party failures in India.
- Display sizes: hero title `clamp(3rem, 9vw, 9rem)`; section titles `clamp(2.2rem, 5vw, 4.5rem)`; body `1rem–1.125rem`, line height 1.6–1.7; max line length about 65 characters.
- Headlines use tight line height (1.0–1.1) and mixed case. Italics for emotional words: *"the moment"*, *"forever"*.

### Layout and graphic language

- **Generous negative space.** Text sits in corners and lower thirds, like film subtitles. The image is the hero, not the text.
- **Thin gold rules and small ornaments** — a single line with a diamond or a lamp-flame mark. No heavy borders.
- **Numbers as chapter marks:** 01 — The Lamp, 02 — The Mandap, 03 — The Gallery, etc. They give the story a film-chapter feel and help navigation.
- **Frame as brand motif:** a thin rectangular outline (the photograph frame) appears as a button outline, a hover state, and the shape through which the camera enters the world. It links the 3D world to the gallery.
- **Photo presentation:** in the gallery, photos appear inside thin brass frames with small captions below (category, place, in a film-credit style). This links the 3D world to the gallery. The caption must read like a real credit, not a fake name — see placeholders in section 9.
- **Texture:** a very subtle film grain overlay (CSS/SVG noise at 3–5% opacity) over the dark sections for a filmic finish. It must not reduce readability.

### Motion language

- **Slow is premium.** Camera moves use long, smooth eases (2–4 seconds). UI transitions 300–600 ms. Nothing bounces.
- **One idea per motion.** No element should move for decoration only.
- **Light, not glow.** We use soft shadows, haze and warm light gradients. We avoid neon outlines, pulsing buttons and bright lens flares.
- **The frame that falls into place:** as the user scrolls, a photograph settles into its frame with a slight scale-down and fade, like a print being placed on a table.

### Logo (placeholder)

A simple typographic lockup: **Justin Dev** in Cormorant Garamond, and **PHOTOGRAPHY** in small, widely spaced Manrope below it. Optional mark: a minimal lamp flame inside a thin rectangle (the frame). This is a temporary wordmark until Justin provides a real logo.

---

## 3. Five possible cinematic opening concepts

Each concept is a full-screen, 3D opening scene that leads into the same website. All five fit the *Muhurtham* idea.

### Concept 1 — "The First Lamp" (Recommended)

- **What the visitor sees:** a dark, almost black screen. In the centre, one brass oil lamp (deepam) burns. Its flame is the only light. The camera slowly tilts down and pulls back — and we realise the flame is also *reflected* in still water. The reflection opens up into a whole mandap: carved pillars, hanging marigold garlands, a soft godavari dusk behind. The camera rises from the water and glides forward towards the mandap arch.
- **Where the brand appears:** the title *Justin Dev Photography* is revealed by the lamp's light, as if the flame is lighting the letters. A small line underneath: *"Wedding photography & films · Rajamahendravaram"*. Then a quiet "Scroll to enter" cue.
- **Why it works:** it is simple, emotional and deeply Indian. One lamp is enough to say "wedding". It directly delivers the brief's requirement of "a visually captivating opening scene" without heavy models. It is also the cheapest and most reliable of the five to run well on mobile.
- **Technical weight:** low to medium. A flame shader, a reflection plane, a few warm lights.

### Concept 2 — "The Garland Curtain"

- **What the visitor sees:** the camera sits just behind a dense curtain of hanging marigold, rose and jasmine garlands, out of focus. As the visitor scrolls (or after a beat), the garlands part like stage curtains. Warm light spills through the gap and reveals the mandap, with two seated figures (silhouettes only) under the arch. The brand name sits on the garland strands.
- **Why it works:** the "curtain opens, the film begins" metaphor is very cinematic and gives an immediate sense of ritual. The parting moment is a strong hook.
- **Risks:** covers a lot of the screen with petals, which can hide the environment; garland assets need good textures; more work to make the parting feel physical.
- **Technical weight:** medium. Instanced petals and stems, depth of field.

### Concept 3 — "Through the Frame"

- **What the visitor sees:** a single ornate brass photo frame floats above water in a dark room, holding a softly lit image of a mandap. The camera keeps moving forward and **passes through the frame**; the photograph becomes the real 3D world. The frame's edges pass the camera like a portal.
- **Why it works:** it states the whole concept in one move — "the photograph is a door into the memory". It ties the opening directly to the gallery (Concept 3's portal becomes the transition device used later in the page too).
- **Risks:** a portal transition is a well-known effect; it needs excellent timing and a real 3D scene on the other side to feel fresh.
- **Technical weight:** medium to high. Two scenes, camera clipping through a plane, matching lighting between the photo and the scene.

### Concept 4 — "Lamps on the Godavari"

- **What the visitor sees:** a wide, serene view of river ghats at dusk. Dozens of small leaf boats with lamps drift on dark, rippling water. The camera flies low over the water, following one lamp, and the river leads into the mandap steps. Rajamahendravaram's connection to the Godavari is the soul of the scene.
- **Why it works:** it gives the brand a real sense of place that no generic wedding template can copy. Very local, very memorable.
- **Risks:** water that fills the screen is heavy to render well; reading ripples and reflections at low angles is the hardest part of real-time 3D. Needs strong art direction to avoid looking like a game.
- **Technical weight:** high on desktop, hard on mobile.

### Concept 5 — "The Invitation Opens"

- **What the visitor sees:** the screen is dark and tactile, like a table with a traditional Telugu wedding invitation — cream paper, gold Devanagari/Telugu-style border, a small lamp illustration. A line of light runs across the fold. The card opens, the text glows and lifts off the page, and the letters become architecture: the mandap arch forms from golden light.
- **Why it works:** invitations are emotional objects for Indian families. A typographic opening is unusual among photography sites and feels bespoke. It is also very light to run.
- **Risks:** it is mostly 2D and typographic, so it feels less like "entering a world". The transformation from text to architecture is complex to make convincing.
- **Technical weight:** low for the card, high for the transformation.

### Recommendation

Build **Concept 1 — "The First Lamp"** as the opening. It delivers the strongest emotion for the least technical risk, and it is naturally mobile-friendly. Borrow two touches from the others:

- From Concept 4: the Godavari water and a few floating lamps around the mandap.
- From Concept 3: the **frame as portal**, used for one transition mid-page (from the mandap world into the gallery).

I can also build a quick prototype of Concepts 1 and 2 and compare them if you want to see them before deciding.

---

## 4. Recommended homepage story and scene sequence

The homepage is one continuous journey with **ten chapters**. Desktop shows it as one pinned 3D stage that transforms as you scroll, with HTML text layers on top. On mobile the same chapters play in a lighter form (section 7).

### Chapter map

| # | Chapter | What happens | On-screen text (draft) | Purpose |
|---|---|---|---|---|
| 01 | **The First Lamp** | Dark screen, deepam flame, title reveal, camera lifts from water reflection into the mandap | *Justin Dev Photography* · Wedding photography & films · Rajamahendravaram | Hook, brand, first "wow" |
| 02 | **The Mandap** | Camera rises and travels through the mandap: pillars, garlands, water, floating lamps, drifting petals, warm sun beams | *"Every wedding has a moment that stops time. We exist to keep it."* | Set the world and the promise |
| 03 | **Memories Step Out** | Three featured photographs emerge from the environment. One rises from the water as a reflection that becomes real; two slide out from behind pillars. They float forward, pause, and move on. | *"The day, kept like a film."* + small placeholder captions | Connect world to photography; first glimpse of work |
| 04 | **The Gallery** | The camera passes through one hanging frame (portal). The mandap recedes into darkness; we are now in a long gallery corridor of floating framed photographs over black water. Each frame reflects below. Scroll glides through them. Category filter lets visitors switch sets. | Category tabs: All · Wedding · Films · Pre-wedding · Engagement · Reception · Couple · Events | The heart of the portfolio |
| 05 | **Cinematic Films** | The gallery darkens into a small private screening room. A curtain of warm light, a large screen, a play button in brass. Films show as muted looping previews; clicking opens a full-screen player. | *"Films that bring the day back."* | Show the cinematography service, which is half the brand |
| 06 | **Pre-wedding & Couple** | The scene opens to the outdoors: open sky, a wide horizon, soft sunset light, two frames facing each other. Lighter, younger, playful mood, in contrast with the mandap. | *"Before the wedding: the two of you."* | Target the pre-wedding market |
| 07 | **Seven Rituals (Services)** | Seven brass lamps stand along a step, one per service. On desktop, hovering or focusing a lamp lights it and shows a short description with a preview photo. On mobile, a clean stacked list. | All seven services with one-line descriptions | Clear commercial information |
| 08 | **About Justin Dev** | The 3D world fades to warm ivory paper. Portrait (placeholder) and a calm, honest story. No invented numbers or awards. | *"The person behind the lens."* | Trust |
| 09 | **Enquiry** | Ivory paper continues. A short form and the WhatsApp button. | *"Tell us about your wedding."* | Conversion |
| 10 | **Closing** | Return to the lamp: the flame is blown out gently; darkness; one last line. Footer with contact, location, service area, social links. | *"When the lamps go out, the memory stays."* · © Justin Dev Photography | Emotional close and practical links |

**Draft of the one-line service descriptions (to confirm with Justin):**

1. **Wedding Photography** — The whole ceremony, every ritual, the small looks no one else sees.
2. **Cinematic Wedding Films** — Your day as a film: vows, laughter, and the people around you.
3. **Pre-wedding Shoots** — A relaxed shoot in a place that feels like you, before the big day.
4. **Engagement Photography** — The first celebration of the new chapter.
5. **Reception Photography** — The lights, the stage, the first dance and the crowd.
6. **Couple Photography** — Simple, honest portraits of the two of you.
7. **Birthday & Special Events** — First birthdays, anniversaries, family functions — photographed with the same care.

### Suggestions to make the story stronger (my additions to the brief)

1. **A voice line in the opening.** A single sentence in cursive italic — *"Where every moment becomes a memory"* — fades in under the title. Cheap, and it sticks.
2. **"Your date" in the enquiry.** Ask for the wedding date and place first. It feels like a real booking conversation and helps Justin reply usefully.
3. **WhatsApp-first conversion.** On mobile, a slim, always-visible brass "Book on WhatsApp" button. The form can also open WhatsApp with a pre-filled message. This matches how Indian couples actually book vendors.
4. **Lightweight "Invite" moment.** After the closing line, a small button *"Share this with your partner"* using the Web Share API. Small effort, real sharing value.
5. **Chapter indicator.** A small vertical chapter menu on the right on desktop (01–10) so visitors always know where they are and can jump. It is the "subtitles" of the journey.
6. **Soft optional sound.** A small, off-by-default sound toggle for a 30-second ambient piece in the films section. Off by default, never autoplay.
7. **Language option (later).** An English / Telugu switch. The Telugu version can be shorter. Plan the content files so translation is a data change, not a rebuild.

---

## 5. Detailed 3D animation ideas

The guiding rule: **few, well-made effects with real meaning** beat many cheap ones. The target look is a film still, not a tech demo.

### The environment: "The Mandap on the Water"

An open-sided South Indian mandap stands at the edge of a still pool at dusk.

| Element | How it is built | Visual note |
|---|---|---|
| **Mandap** | Procedural geometry in Three.js from primitives and extruded shapes: base platform, stepped plinth, four to eight carved square pillars, brackets, a tiered roof with a small dome or shikhara, an arch at the entrance | Stone in warm tan; carved detail from a tileable normal map rather than heavy models |
| **Hanging garlands** | Instanced marigold and rose sprites along sagging catenary lines; mango-leaf torans across the arch | Slight sway so the scene feels alive, not frozen |
| **Brass lamps (deepams)** | Simple lathe-shaped brass lamps on the plinth and the steps; emissive flame plane + point light | Each flame is a small animated shader, never a blob |
| **Still water** | A large plane with planar reflection (mirror camera) on desktop. On mobile, a pre-rendered reflection texture with a scrolling normal map | Reflections are the soul of the romance. The whole opening depends on them. |
| **Light** | Low sun behind the mandap, orange haze; warm fill from lamps; soft shadows from pillars | A single HDRI at low intensity for realistic ambient warmth |
| **Fireflies / dust and petals** | Instanced particles: floating petals, tiny golden dust in the light beams, a few fireflies near the water | Slow, sparse, never snowing |
| **Godavari touch** | A few floating leaf-boat lamps drifting slowly on the water in the background | Connects the scene to Rajamahendravaram |

### Camera animation

The camera follows a **fixed spline path** through the whole story. Scroll position sets a `progress` value from 0 to 1, and the camera position, target and field of view are sampled from the path with damping (smooth follow). This gives a film-dolly feel controlled by the visitor.

- **Path design:** start low at water level → rise to reveal the mandap → glide forward through the arch → drift among the first floating frames → pass through a frame → enter the gallery corridor → into the screening room → out to the open sky → rise slightly and settle for the closing.
- **Micro-motion:** even when idle, the camera has a very slow breathing drift and follows the mouse by a few pixels. This alone makes the scene feel alive.
- **Field of view:** 35–40° for a cinematic, slightly telephoto feel. Wider (50–60°) only in the gallery corridor and on mobile.
- **No motion sickness:** no rolls, no fast turns, no sudden zooms. Rotation is smooth and small.

### The transitions (the "wow" moments)

1. **Reflection becomes real (Ch. 01 → 02).** The opening shot is the reflection. As the camera tilts up, the real mandap rises into view. Simple, beautiful, and it needs no trickery.
2. **Photograph rises from water (Ch. 02 → 03).** A frame lies on the water like a reflection. It lifts out, water ripples, and the frame turns right-side up towards the camera. The reflection stays a moment too long, like a memory.
3. **The frame portal (Ch. 03 → 04).** The camera moves towards the largest frame. The photo's content (a warm, blurred wedding corridor) fills the screen, then melts into the actual gallery corridor via a per-pixel soft edge dissolve. This is the brief's "gradually transform from a wedding environment into a gallery" made literal.
4. **World cools to gallery (also in Ch. 03 → 04).** The mandap's lights fade behind us, petals stop, and the sound of water gives way to silence as we enter the gallery. The water stays as the gallery floor, so the two worlds feel like one place.
5. **Film screen unfolds (Ch. 04 → 05).** One gallery frame grows and becomes the cinema screen. Its brass frame becomes the screen border.
6. **Back to daylight (Ch. 05 → 06).** The dark room opens; a soft warm-white light rises from the bottom of the screen like sunrise, and the pre-wedding scene appears. The mood changes from sacred to young and open.
7. **Lamps go out (Ch. 09 → 10).** Seven lamps dim one by one, the last one flickers and goes out. The closing line appears in the dark. A quiet, memorable ending.

### How each photograph is shown in 3D

- **Same method everywhere:** each photo is a plane with a custom shader that samples the image with a *Ken Burns* drift (very slow zoom), a warm colour grade, and a dissolve-in from a slightly larger, blurred state.
- **Frames:** a thin brass border geometry around the plane, with a soft drop shadow and a mirror reflection below when over water.
- **Loading:** textures load only when their chapter is near; before that, a warm blurred placeholder colour holds the frame. No empty black boxes.
- **Caption:** in 3D or as a HTML overlay aligned to the frame — category label and a short caption.

### Effects we will deliberately avoid

- Heavy bloom, lens flares and glow (brief says avoid excessive glow).
- Physics collisions, ragdolls or anything game-like.
- Full post-processing chains on mobile.
- Particles that fill the screen or move fast.
- 3D text geometry. Typography stays in crisp HTML for readability and SEO.

---

## 6. Scroll interaction plan

The core rule: **scrolling stays native and predictable**. We attach the camera to the scroll, not the other way around.

### How it works technically

1. **One fixed 3D canvas** behind the page content for chapters 01–07. It fills the viewport and does not scroll. The page content on top is a tall HTML scroller. The camera listens to the scroll in `useFrame`, not React state — so scrolling never re-renders components.
2. **GSAP ScrollTrigger** defines one "master" timeline for the 3D journey. It maps scroll progress for chapters 01–07 (roughly 700–900vh of scroll) to a single number, `journeyProgress`. The camera path, light intensity, petal count, chapter-specific objects, and text overlays all read from that number.
3. **Damping.** Camera position and look-at ease toward the path value with a smoothing factor each frame, so the camera feels heavy and cinematic and never snaps.
4. **HTML chapters** (08 About, 09 Enquiry, 10 Closing) are normal sections that flow over the canvas. When the canvas leaves the screen, rendering pauses. For chapter 10 we can bring back a light 3D canvas (the last lamp) or use a pre-rendered image.
5. **Text overlays** are pinned inside their chapter with ScrollTrigger. They fade and rise 20–30px, nothing more.

### Scroll rhythm

| Zone | Approx. scroll length | Camera behaviour | Text |
|---|---|---|---|
| 01 The Lamp | 100vh | Almost still; slow tilt up | Title reveal tied to progress |
| 02 The Mandap | 120vh | Forward glide through the arch | One line |
| 03 Memories Step Out | 120vh | Slow push; three photos pass by | Three captions |
| 04 The Gallery | 200vh | Glide down the corridor; a frame passes every ~25vh | Category tabs fixed at top; gallery view toggle |
| 05 Films | 100vh | Stop at the cinema; screen grows | Title + play buttons |
| 06 Pre-wedding & Couple | 100vh | Out into open light | Title + CTA "See pre-wedding work" |
| 07 Services | 100vh | Gentle orbit around seven lamps | Interactive service list |

### Interaction details

- **No scroll-jacking.** The user can scroll as fast or slow as they like; skip to any chapter from the chapter menu; use the keyboard (Page Down, arrow keys, Tab).
- **The chapter menu** (01–10, right side, desktop) uses ScrollTo to jump; current chapter highlighted.
- **Gallery controls** are real HTML buttons: category tabs, a "View as grid" toggle for people who prefer a normal gallery (accessibility plus commercial practicality — some visitors want to see work fast).
- **Photo lightbox.** Clicking a frame or a grid photo opens a full-screen lightbox with next/previous and a caption; Esc closes. This gives a traditional, fast way to examine images without leaving the film.
- **Cursor.** On desktop, a small brass ring cursor grows over interactive elements. Optional; disable for touch and reduced motion.
- **Scroll indicator.** A thin gold progress line or a small "01 / 10" counter.
- **Browser scroll restoration.** On refresh, restore from the top with a short fade, so the opening is not skipped mid-scene.
- **Reduced motion.** If the user prefers reduced motion, the 3D journey is replaced by a static image hero and normal scrolling sections. All content remains reachable.

---

## 7. Desktop and mobile experience

Mobile is not a squeezed desktop. It gets its own choreography, same story.

### Desktop (≥ 1024px, mouse, good GPU)

- Full pinned 3D stage with camera path, planar reflections, soft shadows, light post-processing (subtle depth of field or grain), up to 150 draw calls.
- Mouse parallax, custom cursor, hover-lit service lamps, preview image that follows the cursor.
- Gallery as the 3D corridor, plus a grid toggle.
- Device pixel ratio capped at 1.5–2 depending on measured frame rate.
- Target: 60fps on a typical laptop; never below 30fps in the journey.

### Tablet (768–1023px)

- Same journey, lighter settings: reflections become a static texture, particles reduced, no post-processing, DPR cap 1.5.
- Touch-friendly controls; no hover-only interactions.

### Mobile (≤ 767px) — "Pocket Cinema"

Mobile users are the main booking audience. Priority: **fast load, smooth scroll, clear booking button.**

- **Opening:** a lighter 3D scene — the lamp and reflection, then the mandap with fewer pillars, static reflected backdrop instead of real-time planar reflection, fewer particles, no shadows from moving lights (baked style shadow map or soft blob shadow). DPR cap 1.25–1.5.
- **Shortened journey:** the 3D camera path runs on mobile too if the device passes a quick capability check (WebGL2 available and a short frame-rate test). If not, it automatically switches to the **"Gallery Mode"**: the same chapters as rich static scenes — pre-rendered 3D stills (rendered by us from the desktop scene) used as full-screen backgrounds with parallax, and photos presented as swipeable cards.
- **Text:** larger relative sizes, short lines (max 30–35 characters), never over busy areas of the image — use a soft dark gradient behind text.
- **Gallery on mobile:** horizontal swipe between category cards, plus a vertical grid toggle. Frames do not float in 3D; photos are full-width cards with captions.
- **Films on mobile:** poster image with a large brass play button. Video loads only on tap. Never autoplay video with sound.
- **Services:** stacked accordion; each item opens with its description and image.
- **Sticky booking bar:** a slim bottom bar with *"Book on WhatsApp"* appears after chapter 02. It is always visible but small; it hides while the enquiry form is on screen. Large touch targets (min. 48px).
- **Menu:** a simple full-screen menu sheet with chapters, services, contact and the WhatsApp button.
- **Performance budget on mobile:** initial JS under ~200KB gzipped for the first screen; 3D code loaded after the hero text appears; images lazy-loaded.

### Accessibility and fallbacks (all devices)

- Full keyboard navigation; visible gold focus outlines.
- All text is real HTML text — never baked into images or 3D.
- Alt text for every photo, based on the caption plus the placeholder flag.
- Colour contrast checked for all text on dark and light backgrounds.
- WebGL missing or disabled → automatic "Gallery Mode".
- Prefers-reduced-motion → static hero + standard scrolling, all content available.
- Video always has controls; no autoplay audio.

---

## 8. Recommended technical architecture

### Stack

| Layer | Choice | Reason |
|---|---|---|
| Build tool | **Vite 7** | Fast, simple, static output, works with Node 22 |
| UI | **React 19 + TypeScript** | Component structure; types reduce mistakes in scene parameters and content |
| 3D | **three.js 0.188 + @react-three/fiber 9.8 + @react-three/drei 10.7** | React-friendly scene graph, official React 19 support. We stay on classic WebGL rendering (not WebGPU beta) for device coverage |
| Optional post-processing | **@react-three/postprocessing** | Only soft, cheap effects; disabled on mobile |
| Scroll and animation | **GSAP 3.15 + ScrollTrigger** (+ SplitText for headline reveals, ScrollTo for chapter menu) | Industry standard, free for commercial use, plays well with native scroll |
| Styling | **Plain CSS with CSS variables** (or CSS Modules) | Small, no extra runtime, easy to theme the palette |
| Fonts | **@fontsource** (self-hosted) | Speed and privacy |
| Images | Pre-optimised **AVIF/WebP** with JPEG fallback, `<picture>` + `srcset`; small Node script (`sharp`) to generate sizes | Fast delivery on Indian mobile networks |
| Video | Compressed **MP4 (H.264)** for compatibility + optional **WebM (VP9/AV1)**; poster frames; click-to-play | Universal playback |
| Content | One data file: `src/content/site.ts` (or several JSON files) | Changing text, photos, captions, and the WhatsApp number happens in one place, no component edits |
| Form delivery | Static-friendly form endpoint (e.g. a form service or a small serverless function). **To be decided — see open questions** | Real enquiries without building a server to maintain |
| Hosting | Static hosting (any static host, or Freebuff sites) | No backend to maintain; free/cheap |

**Not recommended now:** Next.js (its server features are not needed), Tailwind (extra dependency for a hand-crafted design), heavy 3D frameworks like Babylon, or R3F v10/WebGPU (still beta). We should also avoid ScrollSmoother unless we test it; native scroll is more reliable, especially on iOS.

### Application structure

```
src/
  main.tsx
  App.tsx                  — page composition and chapter order
  content/
    site.ts                — brand info, WhatsApp number placeholder, services, chapters
    media.ts               — every image/video with caption, category, isPlaceholder flag
  styles/
    tokens.css             — colours, type scale, spacing
    global.css
  experience/              — everything 3D
    Experience.tsx         — the single <Canvas>, quality detection
    CameraRig.tsx          — camera path, scroll progress, damping
    scenes/
      MandapScene.tsx      — opening world
      GalleryCorridor.tsx  — floating frames + reflections
      FilmRoom.tsx         — cinema screen
      OpenSky.tsx          — pre-wedding & couple
      SevenLamps.tsx       — services
      ClosingLamp.tsx      — final shot
    objects/               — Pillar, Arch, Garland, Deepam, Water, Frame, Petals
    shaders/               — flame, water tint, frame dissolve, grain
    journey.ts             — camera keyframes and chapter progress map
  components/              — HTML UI
    Loader.tsx
    ChapterMenu.tsx
    ChapterText.tsx
    GalleryControls.tsx
    GridGallery.tsx
    Lightbox.tsx
    FilmPlayer.tsx
    ServiceList.tsx
    About.tsx
    EnquiryForm.tsx
    WhatsAppButton.tsx
    Footer.tsx
    GalleryModeFallback.tsx — 2D experience when 3D is off
  hooks/
    useReducedMotion.ts
    useDeviceTier.ts       — desktop / tablet / mobile / fallback
```

### How the 3D and HTML layers talk

- **One-way flow:** ScrollTrigger → a `journeyProgress` value in a small store (or ref) → 3D reads it in `useFrame`; HTML overlays read chapter states through ScrollTrigger callbacks.
- **No React state in the frame loop.** All per-frame changes go to refs and materials directly.
- The 3D bundle is loaded with `React.lazy` after the loader screen appears, so the first text paints instantly.

### Content and replacement system (important for the business)

Every media item in `media.ts` is one object:

```ts
{
  id: "gallery-wedding-01",
  type: "image",
  category: "wedding",
  src: "/media/gallery/wedding-01.jpg",     // replace this file, keep the name
  srcSmall: "/media/gallery/wedding-01-800.jpg",
  alt: "Wedding portrait — placeholder",
  caption: "Placeholder — replace with a real wedding photo",
  isPlaceholder: true,
  aspect: "4:5"
}
```

- To replace a photo: drop the new file in `/media/...`, keep the same name, set `isPlaceholder: false`, update the caption and alt. No other code changes.
- The **placeholder tag** ("Placeholder" corner ribbon in the gallery/lightbox and "Sample" label under the caption) is shown only when `isPlaceholder: true`. Real photos automatically lose it.
- The **WhatsApp number** lives in one constant in `site.ts`. While empty, WhatsApp buttons show a safe state ("WhatsApp booking — coming soon") and the form remains the main path.
- Film entries use the same object with `type: "video"`.

### Reference assets style

Use fonts, colours and effects from the "Muhurtham" direction. If a stock 3D asset or HDRI is used (e.g. a CC0 warm dusk environment from Poly Haven), it must be licence-free for commercial use. **Procedural geometry is preferred** for the mandap so that we own everything and download size stays small.

---

## 9. Required images, videos, 3D assets and placeholders

**Status:** no real photographs or videos exist yet. Every visual asset below is a **placeholder** and will be clearly marked as such until replaced.

### How placeholders are made and marked

- We generate elegant, brand-consistent placeholder images: warm cinematic scenes or tinted template images in the site's palette (marigold, gold, teak), never stock photos of other people's weddings passed off as Justin's work.
- Each one shows a small corner ribbon **"PLACEHOLDER"** and a caption like *"Placeholder — Wedding ceremony · replace with real photo"*.
- The opening is 3D and needs no photo. The first real visuals the visitor sees as photography are the placeholders in chapter 03 and the gallery; the ribbon makes their status honest.

### Asset list

| # | Asset | Quantity | Format / size | Notes |
|---|---|---|---|---|
| 1 | **Featured photos** (ch. 03) | 3 | Portrait 4:5, 1200×1500 + 800px small | One per opening set; shown rising from water and floating |
| 2 | **Gallery photos** (ch. 04) | 21 (3 per category × 7) | Portrait 4:5 and landscape 3:2 mix; 1600px + 800px | Categories: wedding, films(stills), pre-wedding, engagement, reception, couple, events |
| 3 | **Films** (ch. 05) | 3 | MP4 H.264 1080p, 20–40s silent preview (≤ 8 MB each) + 8s mobile version + poster JPG | Placeholder clips from brand-consistent generated footage or motion typography |
| 4 | **Pre-wedding set** (ch. 06) | 4 | Landscape 3:2, 1600px | For the open-sky scene and lightbox |
| 5 | **Service preview photos** (ch. 07) | 7 | 1200×900 | One per service; can reuse gallery placeholders at first |
| 6 | **About portrait** (ch. 08) | 1 | Portrait 4:5, 1200×1500 | Placeholder silhouette/empty studio slot labelled "Photo of Justin — to be added" |
| 7 | **Closing background** (ch. 10) | 1 (optional) | 1920×1080 | Pre-rendered frame of the closing lamp, also used for the reduced-motion/mobile fallback |
| 8 | **Mobile fallback stills** ("Gallery Mode") | 6–8 | 1170×2532 (portrait) | Pre-rendered frames of the 3D scenes; generated from our own scene |
| 9 | **Texture: water normal map** | 1 | 512×512 seamless | Can be procedural or CC0 |
| 10 | **Texture / sprite: petal, marigold flower, leaf boat** | 3–4 | 128–256px PNG | Small sprites, instanced |
| 11 | **Texture: stone normal / wood / fabric** | 2–3 | 1024px | Tileable; CC0 or procedural |
| 12 | **HDRI environment** | 1 | 1k–2k HDR | Warm dusk; CC0 (Poly Haven). Optional — lights alone may be enough |
| 13 | **3D models** | 0 | — | The mandap is built procedurally. No paid model needed. An optional ornamental brass frame can be a simple extruded shape. |
| 14 | **Fonts** | 4 families | WOFF2 subset | Cormorant Garamond, Manrope/Jost, Noto Serif Telugu |
| 15 | **Brand mark** | 1 | SVG | Temporary wordmark |

**Total photo placeholders:** about 32 static images, 3 film clips, 6–8 fallback stills, 6–7 textures. All replaceable by filename.

### What the real assets should be (a guide for Justin)

- **Photos:** minimum 3000px on the long edge, edited in one consistent warm cinematic grade. Portrait 4:5 and landscape 3:2 mixes. 3 per service to start.
- **Films:** 1–3 teaser films, 30–90 seconds, with a clean poster frame. Provide the original file and a compressed version.
- **Portrait of Justin:** one natural, warm portrait holding a camera, vertical.
- **Logo and brand details:** if an existing logo exists, send the SVG.

---

## 10. Performance considerations

A cinematic 3D site can be slow if left unchecked. These are the rules that keep it fast and usable.

### Targets

| Metric | Target (mobile) | Target (desktop) |
|---|---|---|
| First content / loader appears | < 1.2 s | < 0.8 s |
| Opening scene interactive | < 4 s on 4G | < 2.5 s |
| Initial JS (first screen, gzipped) | ≤ 200 KB | ≤ 250 KB |
| 3D bundle (lazy loaded, gzipped) | ≤ 220 KB | same |
| Median frame rate in journey | ≥ 40 fps (light mode) | ≥ 55 fps |
| Total media on first visit (before gallery) | ≤ 2.5 MB | ≤ 4 MB |

### Techniques

1. **Loading screen with real progress.** A dark screen with a small lamp and a thin gold progress line tied to actual asset loading. Maximum 5 seconds; after 5 seconds the world starts anyway and remaining textures stream in.
2. **Tiered quality.** A small `useDeviceTier` hook checks WebGL2, screen size, device memory (where available), and measures frame time for the first ~2 seconds, then picks Low / Medium / High. The user can never get stuck; it adapts silently.
3. **One canvas, one frame loop.** All 3D shares a single renderer. Rendering pauses when the canvas scrolls out of view (About/Enquiry) and when the tab is hidden.
4. **DPR clamping.** `Math.min(devicePixelRatio, tier === "high" ? 1.75 : 1.25)`.
5. **Instancing.** Petals, garland flowers, lamps and pillars render through instanced meshes; target fewer than 150 draw calls on desktop and fewer than 60 on mobile.
6. **Cheap reflections.** Planar reflection only on High tier. Medium uses a mirror-plane with a frozen render (updated once after load). Low uses a pre-rendered reflection texture. No real-time reflections on mobile.
7. **No heavy shadow maps on mobile.** One shadow-casting directional light on High; soft blob/AO textures on lower tiers.
8. **Textures sized for their job.** Background textures ≤ 1024px; photo textures ≤ 1024px in the 3D frames (the lightbox uses the full image); use compressed textures (KTX2/Basis) only if needed.
9. **Lazy 3D and lazy media.** The 3D engine loads after first paint. Photos in later chapters load as their chapter approaches. Films load only on play.
10. **Images.** AVIF first, WebP fallback, JPEG last; `srcset` with 480/800/1200/1600 widths; explicit width/height to prevent layout shift; `decoding="async"`; only the first featured image is preloaded.
11. **Fonts.** Self-hosted, subset to Latin + Telugu glyphs needed, `font-display: swap`, preload only the two hero fonts.
12. **Animation.** Transform and opacity only for HTML animation (GPU-friendly). Use `ScrollTrigger` with batched updates. Pause animations when off-screen.
13. **No layout shift.** Fixed canvas, reserved media ratios, fonts preloaded.
14. **India network reality.** Much traffic is on 4G. The "Gallery Mode" fallback and lazy 3D exist mainly for these users. If measured frame rate is poor, drop a tier automatically rather than let the site stutter.
15. **Measured, not guessed.** After build, test on a throttled mobile profile and a mid-range Android device (or Chrome device emulation) and record real numbers for LCP and FPS.

---

## 11. Final recommended design direction

### The direction in one paragraph

**Justin Dev Photography — "Muhurtham: The Golden Hour."** The site is a single evening at a South Indian wedding on the Godavari. It opens on one burning brass lamp and its reflection in still water. Scroll lifts the camera out of the reflection into a warm, candle-lit mandap; photographs lift out of the water and float towards the visitor; the camera passes through a hanging frame and the mandap turns into a long, dark gallery of framed memories reflecting in black water. Films get their own small cinema. Pre-wedding and couple work opens into warm daylight. Seven brass lamps present the seven services. Then the world turns to ivory paper for an honest About, a calm booking form and WhatsApp, and closes as the lamps go out one by one.

### Why this direction wins

- **It fulfils the brief exactly:** romantic Indian wedding architecture, mandap, water and reflections, warm light, a transition from wedding world to photography gallery, a scroll-controlled camera.
- **It is memorable and local:** the lamp, the garlands, the Godavari — a Rajamahendravaram studio that no template can copy.
- **It is commercially practical:** WhatsApp booking is always within reach, the form is simple, the services are clear, and a grid-view toggle means less patient visitors can still see the work.
- **It is realistic to build and run:** one 3D world built from simple geometry, few but excellent effects, and a complete static fallback for weaker phones.
- **It respects the rules in the brief:** no blue styling, no glow effects, no invented facts, no extra pages or features beyond what the business needs.

### What the first build would contain (after your approval)

1. Project setup with React 19 + Vite + TypeScript, and the pinned library versions.
2. Content files with all services, chapters, placeholder media and the placeholder WhatsApp number.
3. Opening scene (Concept 1) + mandap environment at High quality.
4. Full scroll journey Chapters 01–07 with camera path and transitions.
5. HTML chapters 08–10: About, Enquiry form (delivery to be decided), Closing and footer.
6. Gallery controls, grid view, lightbox, film player.
7. Mobile light journey + Gallery Mode fallback + reduced-motion mode.
8. Placeholder tagging system, replacing guide in a short README.

I suggest building in this order so you can review the feel early: **opening scene first**, then the gallery transition, then the rest.

### Open questions before implementation (I can proceed with sensible defaults for all of these)

1. **WhatsApp number** — the brief says "to be added later". I will ship with a clearly marked placeholder and a safe disabled state. Send it when ready.
2. **Reference video** — it did not reach me. Please share it so I can align the mood, pacing and transitions.
3. **Enquiry form delivery** — where should enquiries go? Options: (a) a free form service that emails Justin, (b) a simple serverless form handler, (c) WhatsApp pre-filled message only. My recommendation: (a) or (b) for the form, plus WhatsApp as a one-tap option.
4. **Contact details** — email address, Instagram handle, exact area text, and any existing logo. I will not invent them.
5. **Any real photos or films yet** — even 3–5 could replace the first placeholders immediately. If none, we proceed fully with labelled placeholders.
6. **Tone check** — do you like the name and line *"Muhurtham — The Golden Hour"*, or should we test another name?

**No code will be written until you approve this direction.**

---

*Sources for technical facts: npm registry pages for gsap 3.15.1, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, three 0.188.0; r3f.docs.pmnd.rs installation and migration pages; gsap.com/pricing and gsap.com/blog/3-13 (GSAP free for commercial use, including all plugins).*
