# Webnxt · Zero

An interactive five-chapter WebGL story and a separate grand opening campaign. The root URL opens the story. The Webnxt link and striped orb take visitors to `/#offers` for package pricing, portfolio, FAQs and WhatsApp enquiries. `/#home` opens the studio campaign from the top.

## Run locally

Use Node 22 and a recent browser with WebGL 2.

```sh
npm ci
npm run dev
```

Build with `npm run build` and serve `dist/` at the domain root. Development and preview use Vite. The styles and images are local. No API keys or database are needed.

## Controls

- Draw around the guide with a finger or pointer. Enter and Skip intro bypass the drawing.
- Wheel, swipe vertically or use the arrow keys or Page Up and Page Down. The five scroll lengths are 175, 250, 325, 368 and 50 viewport units. The map uses its final segment for zoom and exploration. The ruler and menu let you jump to another chapter.
- Hold the glowing gate for 3 seconds in the garden or 1.5 seconds in the tunnel. Release early to cancel. Keyboard users can focus it and hold Enter or Space.
- Select a city building for its concept panel. Pan by dragging or using the joystick and arrows. Zoom and reset with the controls on the right.
- Audio starts muted. The round waveform toggles sound. With reduced motion enabled there is less animation, no camera drift and shorter intro transitions.
- Visitors without WebGL can go directly to the offers. The beta form prepares a draft addressed to support@webnxt.co. A visitor must send it in their email app. There is no enrollment database, automatic delivery, partnership with the depicted brands or confirmation of acceptance. Use a real signup integration before relying on the beta for registrations.

## Creative and technical decisions

The live URL supplied for comparison, https://activetheory.net/, showed a creative studio portfolio. The supplied written storyboard instead describes a Zero experience. The written scenes govern this implementation. No matching live Zero scene was available for pixel or motion comparison.

- `Journey.jsx` owns interaction states, the XP counter, BZ ruler, letters, keyboard and pointer input, chapter selection and form. GSAP handles the reveal, progress and hold timelines. CSS handles the editorial type and beveled HUD. The story is client-side and XP lasts for the session on this page.
- `engine.js` renders to a texture and composites a full-screen GLSL pass. Cellular distance fields and multiscale noise model frost and fractures. A dynamic brush texture records the melt trail. Refraction, grain, edge softness, the transition flash and colour shifts are procedural approximations. The renderer limits the internal pixel count for mobile and high-density screens.
- `hand.js` models articulated fingers, forearms, nails, orbiting tokens, a reflective pool, flowers, petals, classical columns and simulated light shafts. Materials use generated highlights. The hands and garden are stylized models.
- `fragments.js` creates the theatre, panes, fragments, fictional Webnxt credits, torn clippings, ember effects and segmented portal. The captions are DOM overlays. The notes replace real currency and the clippings use original wording. Letter emblems and simplified landmarks replace externally sourced logos. The hiring figures come from the creative brief and are marked unverified. Check or replace those figures before public use.
- `city.js` builds a stylized isometric waterfront, towers, roads, trees, animated vehicles, clouds, halo, ticker and selection geometry. Concept cards use the rendered map. `audio.js` uses synthesized Web Audio tones in place of recordings.
- Webnxt's existing logo, teal and ink theme are retained. Local Nunito Sans and Anton, system Georgia/Times and Courier replace proprietary and calligraphic fonts. The existing campaign uses Webnxt's own portfolio images and studio fallback. The story uses no asset or font files from the comparison site.
- Pricing is based on the supplied 30% discount sheet. Payment and external messaging require explicit user action.

## Verification

After a production build, run `node verify-story.mjs` and `node verify.mjs` with Chrome installed. The first exercises the narrative in headless Chrome. The second checks the offer page and fallback. Test artifacts are local to `clone-workspace/webnxt/` and excluded from the build.

To repeat the measured CSSOM comparison in a fresh checkout, clone https://github.com/per-simmons/clone-app-pat-pro-public into `.methodology` at revision `2c03e02d7e1849374739b576b9a0734e6d7e94ab`, run `node recon.mjs` with network access, then run `node verify-story.mjs 2`. Recon takes visual reference captures and reads styles for the public pages. The local comparison runs `.methodology/scripts/assert-styles.mjs` when reference extracts are present. Without the extracts, only interaction tests run.

## Results for the local reference run

- Production build passed. Vite flagged the lazy Three.js chunk at roughly 589 kB before compression.
- Cycle 1 and cycle 2 recorded 66 out of 66 matching shared computed style properties and zero failures across 1440 × 900, 390 × 844 and 820 × 1024. The measurements cover the viewport and drawing surface, not the contents of the canvas. See `clone-workspace/webnxt/06-qa/cycle-2/metrics.json`.
- Desktop and mobile story runs exercised the intro, hold cancellation and completion, chapters, map, draft creation and offer route. The narrative snapshots use reduced motion. Run `node verify-motion.mjs` for the separate normal-motion smoke test.
- The original offer flow passed Chrome checks at widths 1440, 800, 390 and 320, including its fallback without WebGL.
- The live site's simulated visual content, shader values and Zero interactions cannot be compared by CSSOM. The comparison is partial. No claim of pixel equivalence or complete interaction parity is made.

